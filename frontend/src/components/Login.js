// File: src/components/Login.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // <--- ADDED THIS

const Login = ({ setToken }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate(); // <--- HOOK FOR NAVIGATION

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    try {
      const res = await axios.post('http://localhost:8000/token', formData);
      
      // 1. Set the token in parent state (App.js)
      setToken(res.data.access_token);
      
      // 2. Save to LocalStorage for persistence
      localStorage.setItem('token', res.data.access_token);
      
      // 3. REDIRECT TO THE NEW HOMEPAGE
      navigate('/home'); 

    } catch (err) {
      setError('ACCESS DENIED: Invalid Credentials');
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Animated Background Effect */}
      <div style={styles.bgOverlay}></div>

      <div style={styles.card}>
        {/* Header Section */}
        <div style={styles.header}>
          <div style={styles.iconCircle}>🛡️</div>
          <h1 style={styles.title}>WILDLIFE DEFENSE GRID</h1>
          <p style={styles.subtitle}>RESTRICTED COMMAND ACCESS</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>OPERATOR ID</label>
            <input 
              style={styles.input} 
              type="text" 
              placeholder="Enter ID..." 
              value={username}
              onChange={e => setUsername(e.target.value)} 
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>SECURITY CODE</label>
            <input 
              style={styles.input} 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={e => setPassword(e.target.value)} 
            />
          </div>

          <button 
            style={isLoading ? {...styles.button, ...styles.buttonLoading} : styles.button} 
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'AUTHENTICATING...' : 'INITIATE SESSION'}
          </button>
        </form>

        {error && (
          <div style={styles.errorBox}>
            <span style={{marginRight: '10px'}}>⚠</span> {error}
          </div>
        )}
      </div>
      
      <div style={styles.footer}>
        SYSTEM STATUS: <span style={{color: '#0f0'}}>ONLINE</span> | ENCRYPTION: <span style={{color: '#0f0'}}>256-BIT</span>
      </div>
    </div>
  );
};

// --- STYLES (Kept exactly as you designed them) ---
const styles = {
  container: {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#0f172a', // Deep dark blue/black
    position: 'relative',
    overflow: 'hidden',
    fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  bgOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'radial-gradient(circle at 50% 50%, #1e293b 0%, #000000 100%)',
    zIndex: 0,
  },
  card: {
    position: 'relative',
    zIndex: 1,
    width: '450px', // BIGGER WIDTH
    padding: '50px', // BIGGER PADDING
    background: 'rgba(30, 41, 59, 0.7)', // Semi-transparent glass
    backdropFilter: 'blur(12px)', // Strong blur
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  iconCircle: {
    fontSize: '50px',
    marginBottom: '15px',
    filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.3))',
  },
  title: {
    color: '#fff',
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '2px',
    margin: '0 0 5px 0',
    textTransform: 'uppercase',
  },
  subtitle: {
    color: '#94a3b8', // Muted blue-grey
    fontSize: '12px',
    fontWeight: '600',
    letterSpacing: '4px',
    margin: 0,
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    color: '#cbd5e1',
    fontSize: '12px',
    fontWeight: 'bold',
    marginBottom: '8px',
    letterSpacing: '1px',
  },
  input: {
    width: '100%',
    padding: '15px', // Taller inputs
    fontSize: '16px',
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#fff',
    outline: 'none',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box', // Fixes width issues
  },
  button: {
    width: '100%',
    padding: '18px', // Bigger button
    marginTop: '10px',
    background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', // Red gradient
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    letterSpacing: '1px',
    cursor: 'pointer',
    transition: 'transform 0.2s',
    boxShadow: '0 4px 6px -1px rgba(220, 38, 38, 0.5)',
  },
  buttonLoading: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  errorBox: {
    marginTop: '20px',
    padding: '12px',
    background: 'rgba(239, 68, 68, 0.2)',
    border: '1px solid #ef4444',
    borderRadius: '6px',
    color: '#fca5a5',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    boxSizing: 'border-box',
  },
  footer: {
    position: 'absolute',
    bottom: '20px',
    color: '#64748b',
    fontSize: '12px',
    letterSpacing: '1px',
    zIndex: 1,
  }
};

export default Login;