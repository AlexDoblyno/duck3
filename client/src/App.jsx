import React from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { Login } from './login/login';
import { Play } from './play/play';
import { Scores } from './scores/scores';
import { About } from './about/about';
import { AuthState } from './login/authState';
import './App.css'; 

function App() {
  const [userName, setUserName] = React.useState(localStorage.getItem('userName') || '');
  const [authState, setAuthState] = React.useState(userName ? AuthState.Authenticated : AuthState.Unauthenticated);

  return (
    <BrowserRouter>
      <div className='app-container'>
        {/* 顶部导航栏 (复用你的 Tab 样式，但改用 NavLink) */}
        <header className='cyber-tabs-nav'>
            <NavLink className='cyber-tab-btn' to=''>Login</NavLink>
            {authState === AuthState.Authenticated && (
                <>
                <NavLink className='cyber-tab-btn' to='play'>Play</NavLink>
                <NavLink className='cyber-tab-btn' to='scores'>Scores</NavLink>
                <NavLink className='cyber-tab-btn' to='about'>Tech</NavLink>
                </>
            )}
        </header>

        <Routes>
          <Route path='/' element={
            <Login
              userName={userName}
              authState={authState}
              onAuthChange={(userName, authState) => {
                setAuthState(authState);
                setUserName(userName);
              }}
            />
          } exact />
          <Route path='/play' element={<Play userName={userName} />} />
          <Route path='/scores' element={<Scores />} />
          <Route path='/about' element={<About />} />
          <Route path='*' element={<NotFound />} />
        </Routes>

        <footer style={{marginTop: '20px', color: '#666', fontSize: '12px'}}>
          <span>Author: Your Name</span>
          <a href="https://github.com/your/repo">GitHub</a>
        </footer>
      </div>
    </BrowserRouter>
  );
}

function NotFound() {
  return <main className='container-fluid bg-secondary text-center'>404: Return to sender. Address unknown.</main>;
}

export default App;