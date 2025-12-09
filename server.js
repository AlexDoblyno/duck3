const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const http = require('http');
//引入 Socket.io
const { Server } = require('socket.io');

const app = express();
const PORT = 3000;

// 3. 创建 HTTP 服务器并绑定 Socket.io
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // 允许前端 React 的地址
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(bodyParser.json());

// 连接 MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/duckGameDB')
    .then(() => console.log('✅ MongoDB 连接成功'))
    .catch(err => console.error('❌ MongoDB 连接失败:', err));

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    maxScore: { type: Number, default: 0 }
});
const User = mongoose.model('User', UserSchema);

// --- WebSocket 连接监听 ---
io.on('connection', (socket) => {
    console.log('🔌 一个玩家已连接 (Socket ID):', socket.id);
    
    socket.on('disconnect', () => {
        console.log('❌ 玩家断开连接');
    });
});

// --- API 路由 ---

app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const newUser = new User({ username, password });
        await newUser.save();
        res.json({ success: true, message: '注册成功' });
    } catch (error) {
        res.json({ success: false, message: '用户名已存在' });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username, password });
    if (user) {
        res.json({ success: true, username: user.username, maxScore: user.maxScore });
    } else {
        res.json({ success: false, message: '账号或密码错误' });
    }
});

app.post('/api/score', async (req, res) => {
    const { username, score } = req.body;
    try {
        const user = await User.findOne({ username });
        let updated = false;
        if (user && score > user.maxScore) {
            user.maxScore = score;
            await user.save();
            updated = true;
        }
        const allPlayers = await User.find({}, 'username maxScore').sort({ maxScore: -1 });
        
        // 广播完整名单
        io.emit('leaderboard_update', allPlayers);
        
        res.json({ success: true, updated });
    } catch (error) {
        res.status(500).json({ error: '保存分数失败' });
    }
});

// 获取排行榜的接口
app.get('/api/leaderboard', async (req, res) => {
    const allPlayers = await User.find({}, 'username maxScore').sort({ maxScore: -1 });
    res.json(allPlayers);
});

app.get('/api/leaderboard', async (req, res) => {
    const topPlayers = await User.find({}, 'username maxScore').sort({ maxScore: -1 }).limit(10);
    res.json(topPlayers);
});

// 注意：这里改用 server.listen 而不是 app.listen, 因为已经不再使用http而是ws
server.listen(PORT, () => {
    console.log(`🚀 WebSocket & API 服务器运行在 http://localhost:${PORT}`);
});