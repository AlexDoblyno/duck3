const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const uuid = require('uuid');

// 1. 连接数据库
const url = 'mongodb://127.0.0.1:27017/duckGameDB';
mongoose.connect(url)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ DB Connection Error:', err));

// 2. 定义 Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  token: { type: String },
  maxScore: { type: Number, default: 0 },
});

const User = mongoose.model('User', userSchema);

// 3. 导出数据库操作函数
async function getUser(username) {
  return User.findOne({ username: username });
}

async function getUserByToken(token) {
  return User.findOne({ token: token });
}

async function createUser(username, password) {
  // Simon 项目通常会加密密码，这里为了演示简单，直接存储
  const user = new User({ username, password, token: uuid.v4() });
  await user.save();
  return user;
}

async function updateScore(username, score) {
  const user = await User.findOne({ username });
  if (user && score > user.maxScore) {
    user.maxScore = score;
    await user.save();
    return true; // Updated
  }
  return false; // Not updated
}

async function getHighScores() {
  return User.find({}, 'username maxScore').sort({ maxScore: -1 }); // 获取所有人
}

module.exports = {
  getUser,
  getUserByToken,
  createUser,
  updateScore,
  getHighScores,
};