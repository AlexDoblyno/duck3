import React from 'react';
import { GameEvent, GameNotifierInstance } from '../gameNotifier';

export function Scores() {
  const [scores, setScores] = React.useState([]);

  React.useEffect(() => {
    // 1. 初始加载 HTTP
    fetch('/api/scores')
      .then((response) => response.json())
      .then((scores) => {
        setScores(scores);
      });

    // 2. 监听 WS 消息，收到后重新拉取 HTTP
    const handleGameEvent = (event) => {
        if (event.type === GameEvent.EndGame) {
            fetch('/api/scores').then(r => r.json()).then(s => setScores(s));
        }
    };
    
    GameNotifierInstance.addHandler(handleGameEvent);
    return () => GameNotifierInstance.removeHandler(handleGameEvent);
  }, []);

  return (
    <div className="full-leaderboard-container">
      <div className="lb-header"><span className="lb-title">Global Scores</span></div>
      <div className="lb-list">
        {scores.map((s, i) => (
          <div key={i} className='cyber-row'>
            <span className='rank-num'>{i + 1}</span>
            <span className='username'>{s.username}</span>
            <span className='row-right'>{s.maxScore}</span>
          </div>
        ))}
      </div>
    </div>
  );
}