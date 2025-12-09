import React from 'react';
import { AuthState } from './authState';

export function Login({ userName, authState, onAuthChange }) {
  const [uName, setUName] = React.useState(userName);
  const [password, setPassword] = React.useState('');
  const [msg, setMsg] = React.useState('');

  async function loginOrRegister(endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: JSON.stringify({ username: uName, password: password }),
      headers: { 'Content-type': 'application/json; charset=UTF-8' },
    });
    
    if (response.ok) {
      localStorage.setItem('userName', uName);
      onAuthChange(uName, AuthState.Authenticated);
    } else {
      const body = await response.json();
      setMsg(`Error: ${body.msg}`);
    }
  }

  return (
    <div className='glass-panel auth-box'>
        <h1>🦆 NEON HUNT</h1>
        {authState !== AuthState.Unknown && (
            <>
            <input type='text' placeholder='Your Name' value={uName} onChange={(e) => setUName(e.target.value)} />
            <input type='password' placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className='btn-primary' onClick={() => loginOrRegister('/api/auth/login')}>Login</button>
            <button className='btn-primary' onClick={() => loginOrRegister('/api/auth/create')}>Create</button>
            <p style={{color:'red'}}>{msg}</p>
            </>
        )}
        
        {authState === AuthState.Authenticated && (
             <button className='btn-primary' onClick={() => {
                 localStorage.removeItem('userName');
                 onAuthChange(userName, AuthState.Unauthenticated);
             }}>Logout</button>
        )}
    </div>
  );
}