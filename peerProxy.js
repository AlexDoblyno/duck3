const { WebSocketServer } = require('ws');
const uuid = require('uuid');

class PeerProxy {
  constructor(httpServer) {
    // 创建 WebSocket 服务器对象，noServer: true 表示我们复用 HTTP 服务器端口
    const wss = new WebSocketServer({ noServer: true });

    // 处理 HTTP 协议升级到 WebSocket 协议的过程
    httpServer.on('upgrade', (request, socket, head) => {
      wss.handleUpgrade(request, socket, head, function done(ws) {
        wss.emit('connection', ws, request);
      });
    });

    // 记录所有连接的客户端
    let connections = [];

    wss.on('connection', (ws) => {
      const connection = { id: uuid.v4(), alive: true, ws: ws };
      connections.push(connection);

      // 转发消息：当收到某人的消息时，转发给除他以外的所有人
      ws.on('message', (data) => {
        connections.forEach((c) => {
          if (c.id !== connection.id) {
            c.ws.send(data);
          }
        });
      });

      // 连接关闭时，从列表中移除
      ws.on('close', () => {
        const pos = connections.findIndex((o, i) => o.id === connection.id);
        if (pos >= 0) {
          connections.splice(pos, 1);
        }
      });

      // 收到 pong 响应，标记为存活
      ws.on('pong', () => {
        connection.alive = true;
      });
    });

    // 心跳检测：每 10 秒检查一次连接是否还活着
    setInterval(() => {
      connections.forEach((c) => {
        if (!c.alive) {
          c.ws.terminate();
        } else {
          c.alive = false;
          c.ws.ping();
        }
      });
    }, 10000);
  }
}

module.exports = { PeerProxy };