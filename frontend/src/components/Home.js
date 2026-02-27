// File: src/components/Home.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  
  // 1. Live Clock Effect
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. Mock "System Log" messages
  const [logs] = useState([
    "INITIALIZING SECURE HANDSHAKE...",
    "CONNECTING TO SENSOR NODES [ALPHA-1]...",
    "FETCHING GEOSPATIAL LAYERS...",
    "SYNCING REDIS CACHE...",
    "AI THREAT MODEL LOADED.",
    "SYSTEM READY."
  ]);

  const handleLogout = () => {
    localStorage.removeItem('token'); 
    navigate('/');
  };

  return (
    <div style={styles.container}>
      {/* --- BACKGROUND GRID EFFECT --- */}
      <div style={styles.gridBackground}></div>

      {/* --- TOP NAVIGATION --- */}
      <nav style={styles.navbar}>
        <div style={styles.brand}>
           <div style={styles.logoIcon}>🛡️</div>
           <div>
             <h2 style={styles.logoText}>WILDLIFE DEFENSE GRID</h2>
             <span style={styles.version}>v2.5.0 [STABLE]</span>
           </div>
        </div>
        
        <div style={styles.navRight}>
          <div style={styles.clock}>
            {time.toLocaleTimeString()} <span style={{fontSize:'12px', color:'#94a3b8'}}>{time.toLocaleDateString()}</span>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>ABORT SESSION</button>
        </div>
      </nav>

      {/* --- MAIN CONTENT --- */}
      <div style={styles.content}>
        
        {/* WELCOME HEADER */}
        <div style={styles.headerSection}>
          <h1 style={styles.welcome}>COMMANDER DASHBOARD</h1>
          <div style={styles.threatLevel}>
            CURRENT PARK THREAT LEVEL: <span style={{color: '#4ade80'}}>LOW</span>
          </div>
        </div>

        {/* --- MODULE GRID --- */}
        <div style={styles.gridContainer}>
          
          {/* CARD 1: LIVE MAP (ACTIVE) */}
          <div style={styles.card} onClick={() => navigate('/dashboard')}>
            <div style={styles.cardHeader}>
               <span style={styles.icon}>🌍</span>
               <div style={styles.liveBadge}>● LIVE FEED</div>
            </div>
            <h3>TACTICAL MAP</h3>
            <p style={styles.cardText}>Real-time geospatial tracking, sensor alerts, and patrol routing.</p>
            <div style={styles.progressBar}><div style={{width: '90%', background: '#4ade80'}}></div></div>
            <span style={styles.statText}>System Integrity: 98%</span>
          </div>

          {/* CARD 2: DRONE FEED (PLACEHOLDER) */}
          <div style={{...styles.card, opacity: 0.8}} onClick={() => alert("DRONE LINK: OFFLINE (Weather Interference)")}>
            <div style={styles.cardHeader}>
               <span style={styles.icon}>🚁</span>
               <div style={{...styles.liveBadge, background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444'}}>● OFFLINE</div>
            </div>
            <h3>DRONE SURVEILLANCE</h3>
            <p style={styles.cardText}>Autonomous aerial recon units and thermal imaging feed.</p>
            <div style={styles.progressBar}><div style={{width: '0%', background: '#ef4444'}}></div></div>
            <span style={styles.statText}>Connection Lost</span>
          </div>

          {/* CARD 3: INTEL REPORTS (PLACEHOLDER) */}
          <div style={styles.card} onClick={() => alert("Module Access Restricted to Admin")}>
            <div style={styles.cardHeader}>
               <span style={styles.icon}>📂</span>
               <div style={{...styles.liveBadge, background: 'rgba(251, 191, 36, 0.2)', color: '#fbbf24'}}>● RESTRICTED</div>
            </div>
            <h3>INCIDENT LOGS</h3>
            <p style={styles.cardText}>Historical poaching data, arrest records, and evidence locker.</p>
            <div style={styles.progressBar}><div style={{width: '100%', background: '#fbbf24'}}></div></div>
            <span style={styles.statText}>Last Update: 24h ago</span>
          </div>

        </div>

        {/* --- BOTTOM SYSTEM TERMINAL --- */}
        <div style={styles.terminal}>
          <div style={styles.terminalHeader}>// SYSTEM_LOGS / RECENT_ACTIVITY</div>
          {logs.map((log, i) => (
            <div key={i} style={styles.logLine}>
              <span style={{color: '#4ade80', marginRight: '10px'}}>{`>`}</span> 
              {log}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

// --- ENHANCED CSS STYLES ---
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0b1120', // Very dark blue
    color: '#e2e8f0',
    fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  // Subtle grid pattern for "Tech" feel
  gridBackground: {
    position: 'absolute',
    top: 0, left: 0, width: '100%', height: '100%',
    backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
    zIndex: 0,
    pointerEvents: 'none',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 40px',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderBottom: '1px solid #334155',
    backdropFilter: 'blur(10px)',
    zIndex: 10,
  },
  brand: { display: 'flex', alignItems: 'center', gap: '15px' },
  logoIcon: { fontSize: '28px' },
  logoText: { margin: 0, fontSize: '20px', letterSpacing: '2px', color: '#fff', fontWeight: '800' },
  version: { fontSize: '10px', color: '#64748b', letterSpacing: '1px', fontWeight: 'bold' },
  navRight: { display: 'flex', alignItems: 'center', gap: '30px' },
  clock: { textAlign: 'right', fontSize: '18px', fontWeight: 'bold', fontFamily: 'monospace', color: '#4ade80' },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #ef4444',
    color: '#ef4444',
    padding: '8px 20px',
    cursor: 'pointer',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '12px',
    letterSpacing: '1px',
    transition: 'all 0.2s',
  },
  content: {
    flex: 1,
    zIndex: 1,
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  headerSection: { textAlign: 'center', marginBottom: '50px' },
  welcome: { fontSize: '3rem', margin: '0 0 10px 0', textShadow: '0 0 20px rgba(74, 222, 128, 0.2)' },
  threatLevel: { fontSize: '1.2rem', color: '#94a3b8', letterSpacing: '2px', fontWeight: 'bold' },
  
  gridContainer: {
    display: 'flex',
    gap: '30px',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: '50px',
    width: '100%',
    maxWidth: '1200px',
  },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    border: '1px solid #334155',
    borderRadius: '16px',
    padding: '25px',
    width: '300px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
    backdropFilter: 'blur(5px)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' },
  icon: { fontSize: '2.5rem' },
  liveBadge: { 
    fontSize: '10px', fontWeight: 'bold', color: '#4ade80', 
    backgroundColor: 'rgba(74, 222, 128, 0.1)', padding: '4px 8px', borderRadius: '12px', border: '1px solid rgba(74, 222, 128, 0.2)'
  },
  cardText: { color: '#94a3b8', fontSize: '14px', lineHeight: '1.5', marginBottom: '20px' },
  progressBar: { height: '4px', background: '#1e293b', borderRadius: '2px', marginBottom: '10px', overflow: 'hidden' },
  statText: { fontSize: '12px', color: '#64748b', fontStyle: 'italic' },
  
  terminal: {
    width: '100%',
    maxWidth: '800px',
    backgroundColor: '#000',
    border: '1px solid #333',
    borderRadius: '8px',
    padding: '20px',
    fontFamily: 'monospace',
    opacity: 0.8,
  },
  terminalHeader: { color: '#666', fontSize: '12px', borderBottom: '1px solid #333', paddingBottom: '10px', marginBottom: '10px' },
  logLine: { color: '#ccc', fontSize: '13px', marginBottom: '5px' }
};

export default Home;