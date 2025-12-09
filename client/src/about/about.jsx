import React, { useState } from 'react';

// --- 技术栈详细介绍数据 (静态常量定义在组件外部) ---
const TECH_DETAILS = {
  client: {
    title: "CLIENT SIDE (前端)",
    desc: "React Single Page Application (SPA)。负责界面渲染、用户交互、动画展示以及与服务器的实时通信。",
    stack: [
      { name: "React 18 + Hooks", note: "核心 UI 库，使用函数式组件和 Hooks 管理状态" },
      { name: "Vite", note: "下一代前端构建工具，提供极速的开发服务器冷启动和热更新 (HMR)" },
      { name: "React Router Dom", note: "处理前端路由导航 (Login/Play/Scores/About)" },
      { name: "Native WebSocket (ws)", note: "使用浏览器原生 API 监听服务器的实时广播" },
      { name: "CSS3 Animations", note: "手写 Keyframes 实现数据包流动、飞行和爆炸动画" },
      { name: "Cyberpunk UI", note: "自定义的磨砂玻璃 (Glassmorphism) 和霓虹光影风格" }
    ]
  },
  server: {
    title: "SERVER SIDE (后端服务)",
    desc: "Node.js 后端服务。处理 HTTP API 请求，托管静态文件，并充当 WebSocket 消息代理。",
    stack: [
      { name: "Node.js", note: "基于 Chrome V8 引擎的 JavaScript 运行时环境" },
      { name: "Express.js", note: "轻量级 Web 应用框架，处理路由和中间件" },
      { name: "ws (WebSocket Library)", note: "轻量级 WS 库，用于实现 WebSocket 服务器" },
      { name: "PeerProxy Pattern", note: "Simon 风格模式：服务器仅作为消息转发代理，不主动广播数据" },
      { name: "HTTP/WS Upgrade", note: "在同一端口上同时处理 HTTP 请求和 WebSocket 连接升级" }
    ]
  },
  db: {
    title: "DATABASE (数据存储)",
    desc: "持久化存储层。用于安全地保存用户信息、认证凭据和游戏最高得分记录。",
    stack: [
      { name: "MongoDB", note: "面向文档的 NoSQL 数据库，存储 BSON 格式数据" },
      { name: "Mongoose ODM", note: "为 MongoDB 提供基于 Schema 的对象数据建模" },
      { name: "User Schema", note: "定义了用户名、密码和最高分的数据结构" },
      { name: "Atlas (Optional)", note: "可部署在 MongoDB Atlas 云数据库服务上" }
    ]
  }
};

export function About() {
  // 控制技术详情弹窗的状态 (存储 'client', 'server', 'db' 或 null)
  const [selectedTech, setSelectedTech] = useState(null);

  // 关闭弹窗的辅助函数
  const closeModal = () => setSelectedTech(null);

  return (
    <div className="tech-container">
      <h2 style={{marginTop:0, marginBottom:'40px', color:'white', letterSpacing:'4px', fontSize:'14px', textTransform:'uppercase'}}>
        System Architecture & Tech Stack
      </h2>
      
      <div className="arch-diagram">
        
        {/* 节点 1: Client */}
        <div className="tech-node clickable" onClick={() => setSelectedTech('client')}>
          <span className="tech-icon">💻</span>
          <div className="tech-name">Client</div>
          <div className="tech-desc">React SPA<br/>Vite / Router</div>
          <div className="click-hint">Click for Details</div>
        </div>

        {/* 连接线 1: Client <-> Server */}
        <div className="connection-line">
          {/* 蓝点：HTTP 请求 (Login/Score Fetch) */}
          <div className="data-packet packet-http"></div>
          {/* 紫点：WebSocket 消息 (Peer Notification) */}
          <div className="data-packet packet-ws"></div>
        </div>

        {/* 节点 2: Server (Service) */}
        <div className="tech-node clickable" onClick={() => setSelectedTech('server')}>
          <span className="tech-icon">⚙️</span>
          <div className="tech-name">Service</div>
          <div className="tech-desc">Node/Express<br/>WS PeerProxy</div>
          <div className="click-hint">Click for Details</div>
        </div>

        {/* 连接线 2: Server <-> DB */}
        <div className="connection-line">
          {/* 金点：数据库读写 */}
          <div className="data-packet packet-db"></div>
          <div className="data-packet packet-db-res"></div>
        </div>

        {/* 节点 3: Database */}
        <div className="tech-node clickable" onClick={() => setSelectedTech('db')}>
          <span className="tech-icon">🗄️</span>
          <div className="tech-name">Database</div>
          <div className="tech-desc">MongoDB<br/>Mongoose</div>
          <div className="click-hint">Click for Details</div>
        </div>

      </div>

      {/* 图例说明 */}
      <div className="tech-legend">
        <div className="legend-item">
          <div className="dot-sample" style={{background:'#2196f3', boxShadow:'0 0 5px #2196f3'}}></div>
          <span>HTTP API Calls</span>
        </div>
        <div className="legend-item">
          <div className="dot-sample" style={{background:'#bc13fe', boxShadow:'0 0 5px #bc13fe'}}></div>
          <span>WS Peer Notify</span>
        </div>
        <div className="legend-item">
          <div className="dot-sample" style={{background:'#ffd700', boxShadow:'0 0 5px #ffd700'}}></div>
          <span>DB Operations</span>
        </div>
      </div>

      {/* --- 详情模态框 (Modal) --- */}
      {selectedTech && TECH_DETAILS[selectedTech] && (
        <div className="tech-modal-overlay" onClick={closeModal}>
          {/* stopPropagation 防止点击内容区域时关闭弹窗 */}
          <div className="tech-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{TECH_DETAILS[selectedTech].title}</h3>
              <button className="close-btn" onClick={closeModal}>×</button>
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
  );
}