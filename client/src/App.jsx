import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const API_URL = 'http://localhost:3000/api';
const SOCKET_URL = 'http://localhost:3000';

const TECH_DETAILS = {
  client: {
    title: "CLIENT SIDE (前端)",
    desc: "负责界面渲染、用户交互、动画展示以及与服务器的实时通信。",
    stack: [
      { name: "React 18", note: "核心 UI 库，组件化开发" },
      { name: "Vite", note: "极速构建工具，HMR 热更新" },
      { name: "Socket.io-client", note: "WebSocket 客户端，接收实时广播" },
      { name: "CSS3 Animations", note: "原生 Keyframes 实现粒子流动与飞行" },
      { name: "Glassmorphism", note: "磨砂玻璃 UI 设计风格" }
    ]
  },
  server: {
    title: "SERVER SIDE (后端)",
    desc: "处理业务逻辑、API 路由分发、WebSocket 连接管理以及数据广播。",
    stack: [
      { name: "Node.js", note: "基于 Chrome V8 的 JS 运行时" },
      { name: "Express", note: "轻量级 Web 服务器框架" },
      { name: "Socket.io", note: "WebSocket 服务端，实现实时双向通信" },
      { name: "CORS", note: "处理跨域资源共享" },
      { name: "Body-Parser", note: "解析 HTTP 请求体 JSON 数据" }
    ]
  },
  db: {
    title: "DATABASE (数据库)",
    desc: "持久化存储用户数据，确保服务器重启后数据不丢失。",
    stack: [
      { name: "MongoDB", note: "NoSQL 文档型数据库" },
      { name: "Mongoose", note: "ODM 库，定义 User Schema 模型" },
      { name: "MongoDB Compass", note: "数据库可视化管理工具" }
    ]
  }
};

// 根据用户名生成唯一的渐变色
const getAvatarStyle = (username) => {
  const colors = [
    ['#f43f5e', '#e11d48'], // Red
    ['#8b5cf6', '#7c3aed'], // Violet
    ['#06b6d4', '#0891b2'], // Cyan
    ['#10b981', '#059669'], // Emerald
    ['#f59e0b', '#d97706'], // Amber
    ['#ec4899', '#db2777'], // Pink
  ];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  const [c1, c2] = colors[index];
  return { background: `linear-gradient(135deg, ${c1}, ${c2})` };
};

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('auth'); 
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [selectedTech, setSelectedTech] = useState(null);
  

  const [activeTab, setActiveTab] = useState('game');
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [ducks, setDucks] = useState([]); 
  const [leaderboard, setLeaderboard] = useState([]);
  const [gameFinished, setGameFinished] = useState(false);

  const duckIdCounter = useRef(0);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;
    socket.on('connect', () => console.log('✅ Connected'));
    socket.on('leaderboard_update', (newData) => {
      console.log('📡 Data updated');
      setLeaderboard(newData);
    });
    return () => socket.disconnect();
  }, []);

  const handleAuth = async () => {
    if (!username || !password) return setMsg('请输入账号密码');
    try {
      const endpoint = authMode === 'login' ? '/login' : '/register';
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        if (authMode === 'login') {
          setUser(data.username);
          setView('game');
          fetchLeaderboard();
        } else {
          setMsg('注册成功，请登录');
          setAuthMode('login');
        }
      } else {
        setMsg(data.message);
      }
    } catch (err) { setMsg('服务器连接失败'); }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API_URL}/leaderboard`);
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {}
  };

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(30);
    setDucks([]);
    setGameFinished(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { endGame(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;
    let speed = 800;
    if (timeLeft < 20) speed = 600;
    if (timeLeft < 10) speed = 400;

    const spawner = setInterval(() => {
      const id = duckIdCounter.current++;
      const startFromLeft = Math.random() > 0.5;
      const duration = (Math.random() * 2 + 1.5).toFixed(1);
      const top = Math.random() * 70 + 10; 
      setDucks(prev => [...prev, {
        id, isDead: false,
        style: { top: `${top}%`, animation: `${startFromLeft ? 'flyLeftToRight' : 'flyRightToLeft'} ${duration}s linear forwards` }
      }]);
    }, speed);
    return () => clearInterval(spawner);
  }, [isPlaying, timeLeft]);

  const handleDuckClick = (id) => {
    if (!isPlaying) return;
    setDucks(prev => prev.map(duck => {
      if (duck.id === id && !duck.isDead) {
        setScore(s => s + 10);
        return { ...duck, isDead: true }; 
      }
      return duck;
    }));
    setTimeout(() => { setDucks(prev => prev.filter(d => d.id !== id)); }, 400);
  };

  const endGame = async () => {
    setIsPlaying(false);
    setGameFinished(true);
    await fetch(`${API_URL}/score`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user, score: score }) 
    });
  };

  // --- 登录界面 ---
  if (view === 'auth') {
    return (
      <div className="app-container">
        <div className="glass-panel auth-box">
          <h1 style={{margin:0, fontSize:'40px'}}>🦆</h1>
          <h2 style={{color:'white', margin:'10px 0'}}>NEON HUNT</h2>
          <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <button className="btn-primary" onClick={handleAuth}>{authMode==='login'?'进入系统':'注册'}</button>
          <p style={{color:'#94a3b8', fontSize:'12px', marginTop:'15px', cursor:'pointer'}} 
             onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setMsg('')}}>
             {authMode==='login'?'没有账号? 注册':'返回登录'}
          </p>
          <p style={{color:'#ef4444', fontSize:'12px'}}>{msg}</p>
        </div>
      </div>
    );
  }

  // --- 主界面 ---
  return (
    <div className="app-container">
      
      {/* 1. Tab 导航 */}
      <div className="cyber-tabs">
        <button className={`cyber-tab-btn ${activeTab === 'game' ? 'active' : ''}`} onClick={() => setActiveTab('game')}>
          🎮 Game
        </button>
        <button className={`cyber-tab-btn ${activeTab === 'rank' ? 'active' : ''}`} onClick={() => setActiveTab('rank')}>
          🏆 Rank
        </button>
        <button className={`cyber-tab-btn ${activeTab === 'tech' ? 'active' : ''}`} onClick={() => setActiveTab('tech')}>
          ⚡ Tech
        </button>
      </div>

      {/* --- Tab 1: 游戏区 --- */}
      {activeTab === 'game' && (
        <>
          <div className="glass-panel hud">
            <div className="hud-item"><label>AGENT</label><span>{user}</span></div>
            <div className="hud-item"><label>SCORE</label><span className="score-val">{score}</span></div>
            <div className="hud-item"><label>TIME</label><span style={{color:timeLeft<=5?'#ef4444':'white'}}>{timeLeft}s</span></div>
          </div>

          <div className="game-area">
            {ducks.map(duck => (
              <div
                key={duck.id}
                className={`duck ${duck.isDead ? 'dead' : ''}`}
                style={duck.style} 
                onMouseDown={() => handleDuckClick(duck.id)}
                onAnimationEnd={() => !duck.isDead && setDucks(prev => prev.filter(d => d.id !== duck.id))}
              >
                {duck.isDead ? '💥' : '🦆'}
              </div>
            ))}

            {(!isPlaying) && (
              <div className="overlay">
                <h2 style={{color: gameFinished ? '#ef4444' : 'white'}}>
                  {gameFinished ? 'MISSION OVER' : 'READY?'}
                </h2>
                {gameFinished && <div style={{fontSize:'24px', marginBottom:'20px'}}>FINAL SCORE: <b style={{color:'#ffd700'}}>{score}</b></div>}
                <button className="btn-primary" style={{width:'auto', padding:'12px 40px'}} onClick={startGame}>
                  {gameFinished ? 'RETRY' : 'START MISSION'}
                </button>
                <div style={{marginTop:'20px', color:'#94a3b8', fontSize:'12px'}}>
                  Current Champion: <span style={{color:'#00f3ff'}}>{leaderboard[0]?.username || '---'}</span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* --- Tab 2: 排行榜 --- */}
      {activeTab === 'rank' && (
        <div className="full-leaderboard-container">
          <div className="lb-header">
            <span className="lb-title">GLOBAL RANKING</span>
            <span className="lb-title" style={{color: '#00f3ff'}}>LIVE DATA ●</span>
          </div>

          <div className="lb-list">
            {leaderboard.length === 0 ? (
              <div style={{textAlign:'center', padding:'40px', color:'#64748b'}}>连接服务器中...</div>
            ) : (
              leaderboard.map((p, i) => {
                const rank = i + 1;
                const isMe = p.username === user;
                let rowClass = 'cyber-row';
                if (rank === 1) rowClass += ' rank-1';
                if (rank === 2) rowClass += ' rank-2';
                if (rank === 3) rowClass += ' rank-3';
                if (isMe) rowClass += ' is-me';

                const initial = p.username.charAt(0).toUpperCase();

                return (
                  <div key={i} className={rowClass}>
                    <div className="row-left">
                      <div className="rank-num">
                        {rank === 1 ? '👑' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
                      </div>
                      <div className="avatar" style={getAvatarStyle(p.username)}>
                        {initial}
                      </div>
                      <div className="username">
                        {p.username}
                        {isMe && <span style={{fontSize:'10px', marginLeft:'6px', opacity:0.6}}>(YOU)</span>}
                      </div>
                    </div>
                    <div className="row-right">
                      {p.maxScore}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <div style={{padding:'15px', textAlign:'center', borderTop:'1px solid rgba(255,255,255,0.05)'}}>
             <button style={{background:'none', border:'none', color:'#ef4444', fontSize:'12px', opacity:0.6, cursor:'pointer', letterSpacing:'1px'}} onClick={()=>location.reload()}>LOGOUT</button>
          </div>
        </div>
      )}

      {activeTab === 'tech' && (
        <div className="tech-container">
          <h2 style={{marginTop:0, marginBottom:'40px', color:'white', letterSpacing:'4px', fontSize:'14px'}}>
            SYSTEM ARCHITECTURE (CLICK NODES)
          </h2>
          
          <div className="arch-diagram">

            <div className="tech-node clickable" onClick={() => setSelectedTech('client')}>
              <span className="tech-icon">💻</span>
              <div className="tech-name">Client</div>
              <div className="tech-desc">React + Vite<br/>Animation CSS</div>
              <div className="click-hint">Click for Info</div>
            </div>

            <div className="connection-line">
              <div className="data-packet packet-http"></div>
              <div className="data-packet packet-http" style={{animationDelay: '1s'}}></div>
              <div className="data-packet packet-ws"></div>
            </div>

            <div className="tech-node clickable" onClick={() => setSelectedTech('server')}>
              <span className="tech-icon">⚙️</span>
              <div className="tech-name">Server</div>
              <div className="tech-desc">Node.js + Express<br/>Socket.io (WS)</div>
              <div className="click-hint">Click for Info</div>
            </div>

            <div className="connection-line">
              <div className="data-packet packet-db"></div>
              <div className="data-packet packet-db-res"></div>
            </div>

            <div className="tech-node clickable" onClick={() => setSelectedTech('db')}>
              <span className="tech-icon">🗄️</span>
              <div className="tech-name">Database</div>
              <div className="tech-desc">MongoDB<br/>Mongoose ODM</div>
              <div className="click-hint">Click for Info</div>
            </div>

          </div>

          <div className="tech-legend">
            <div className="legend-item"><div className="dot-sample" style={{background:'#2196f3', boxShadow:'0 0 5px #2196f3'}}></div><span>HTTP Rest API</span></div>
            <div className="legend-item"><div className="dot-sample" style={{background:'#bc13fe', boxShadow:'0 0 5px #bc13fe'}}></div><span>Socket.io</span></div>
            <div className="legend-item"><div className="dot-sample" style={{background:'#ffd700', boxShadow:'0 0 5px #ffd700'}}></div><span>Data Storage</span></div>
          </div>

          {/* --- 详情模态框 --- */}
          {selectedTech && (
            <div className="tech-modal-overlay" onClick={() => setSelectedTech(null)}>
              {/* --- 点击框外关闭框来更加流畅的使用 --- */}
              <div className="tech-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>{TECH_DETAILS[selectedTech].title}</h3>
                  <button className="close-btn" onClick={() => setSelectedTech(null)}>×</button>
                </div>
                <p className="modal-desc">{TECH_DETAILS[selectedTech].desc}</p>
                <ul className="tech-list">
                  {TECH_DETAILS[selectedTech].stack.map((item, idx) => (
                    <li key={idx}>
                      <span className="tech-item-name">{item.name}</span>
                      <span className="tech-item-note">{item.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default App;