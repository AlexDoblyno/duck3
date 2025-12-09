import React from 'react';
import { GameEvent, GameNotifierInstance } from '../gameNotifier';

export function Play({ userName }) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [timeLeft, setTimeLeft] = React.useState(30);
  const [ducks, setDucks] = React.useState([]); 
  const [gameFinished, setGameFinished] = React.useState(false);
  
  // 使用 Ref 生成唯一的鸭子 ID
  const duckIdCounter = React.useRef(0);

  // --- 游戏主循环逻辑 ---

  // 1. 倒计时计时器
  React.useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame(); // 时间到
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // 2. 鸭子生成器 (Spawner)
  React.useEffect(() => {
    if (!isPlaying) return;
    
    // 动态难度：时间越少，生成速度越快
    let speed = 800;
    if (timeLeft < 20) speed = 600;
    if (timeLeft < 10) speed = 400;

    const spawner = setInterval(() => {
      const id = duckIdCounter.current++;
      const startFromLeft = Math.random() > 0.5;
      const duration = (Math.random() * 2 + 1.5).toFixed(1); // 1.5s ~ 3.5s
      const top = Math.random() * 70 + 10; // 避免贴顶或贴底 (10% ~ 80%)

      setDucks(prev => [...prev, {
        id,
        isDead: false,
        style: {
          top: `${top}%`,
          // 这里的动画名称对应 App.css 里的 @keyframes
          animation: `${startFromLeft ? 'flyLeftToRight' : 'flyRightToLeft'} ${duration}s linear forwards`
        }
      }]);
    }, speed);

    return () => clearInterval(spawner);
  }, [isPlaying, timeLeft]);

  // --- 交互逻辑 ---

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(30);
    setDucks([]);
    setGameFinished(false);
  };

  const handleDuckClick = (id) => {
    if (!isPlaying) return;
    
    setDucks(prev => prev.map(duck => {
      if (duck.id === id && !duck.isDead) {
        setScore(s => s + 10);
        return { ...duck, isDead: true }; // 标记为死亡，触发 CSS 爆炸动画
      }
      return duck;
    }));

    // 0.4秒后从数组移除 (等待 CSS 爆炸动画播放完毕)
    setTimeout(() => {
      setDucks(prev => prev.filter(d => d.id !== id));
    }, 400);
  };

  const endGame = async () => {
    setIsPlaying(false);
    setGameFinished(true);

    // 1. HTTP: 保存分数到数据库
    try {
      await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: userName, score: score }),
      });

      // 2. WebSocket: 广播 "EndGame" 事件给其他玩家
      // 这里的逻辑是：我玩完了 -> 告诉所有人 -> 所有人(包括我)收到消息后去拉取最新排行榜
      GameNotifierInstance.broadcastEvent(userName, GameEvent.EndGame, { score });
      
    } catch (error) {
      console.error('Failed to save score:', error);
    }
  };

  return (
    <div className='game-wrapper' style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      
      {/* 顶部 HUD (仪表盘) */}
      <div className="glass-panel hud">
        <div className="hud-item">
            <label>AGENT</label>
            <span>{userName}</span>
        </div>
        <div className="hud-item">
            <label>SCORE</label>
            <span className="score-val">{score}</span>
        </div>
        <div className="hud-item">
            <label>TIME</label>
            <span style={{ color: timeLeft <= 5 ? '#ef4444' : 'white' }}>{timeLeft}s</span>
        </div>
      </div>

      {/* 游戏主区域 */}
      <div className="game-area">
        {ducks.map(duck => (
          <div
            key={duck.id}
            // CSS 类名控制样式：duck 是基础，dead 会触发停止飞行和爆炸
            className={`duck ${duck.isDead ? 'dead' : ''}`}
            style={duck.style}
            onMouseDown={() => handleDuckClick(duck.id)}
            // 动画结束回调：如果鸭子没死且动画结束了，说明飞出屏幕了，移除它
            onAnimationEnd={() => !duck.isDead && setDucks(prev => prev.filter(d => d.id !== duck.id))}
          >
            {duck.isDead ? '💥' : '🦆'}
          </div>
        ))}

        {/* 遮罩层：游戏未开始或游戏结束时显示 */}
        {(!isPlaying) && (
          <div className="overlay">
            <h2 style={{ color: gameFinished ? '#ef4444' : 'white' }}>
              {gameFinished ? 'MISSION OVER' : 'READY?'}
            </h2>
            
            {gameFinished && (
                <div style={{ fontSize: '24px', marginBottom: '20px' }}>
                    FINAL SCORE: <b style={{ color: '#ffd700' }}>{score}</b>
                </div>
            )}
            
            <button className="btn-primary" style={{ width: 'auto', padding: '12px 40px' }} onClick={startGame}>
              {gameFinished ? 'RETRY' : 'START MISSION'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}