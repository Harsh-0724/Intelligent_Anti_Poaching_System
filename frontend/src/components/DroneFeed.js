// File: src/components/DroneFeed.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const DroneFeed = () => {
  const navigate = useNavigate();
  const [telemetry, setTelemetry] = useState({
    alt: 120,
    bat: 87,
    speed: 45,
    lat: 12.9750,
    lng: 77.5920
  });

  // Simulate changing data
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => ({
        alt: prev.alt + (Math.random() > 0.5 ? 1 : -1),
        bat: Math.max(0, prev.bat - 0.1), // Drain battery slowly
        speed: 40 + Math.floor(Math.random() * 10),
        lat: prev.lat + 0.0001,
        lng: prev.lng + 0.0001
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.container}>
      {/* Top Bar */}
      <div style={styles.topBar}>
        <h2 style={styles.header}>🚁 AERIAL RECON UNIT [ALPHA-1]</h2>
        <button onClick={() => navigate('/home')} style={styles.backBtn}>✖ CLOSE FEED</button>
      </div>

      {/* Main Content: Split into Video and Stats */}
      <div style={styles.grid}>
        
        {/* Fake Video Feed */}
        <div style={styles.videoBox}>
          <div style={styles.overlay}>
             <div style={styles.recDot}>● REC</div>
             <div style={styles.camName}>CAM-04 [THERMAL]</div>
          </div>
          {/* You can replace this gradient with an actual <img> tag of a forest/thermal view */}
          <div style={styles.fakeImage}>
            <div style={styles.targetBox}></div> {/* Animated target box */}
          </div>
        </div>

        {/* Side Panel: Telemetry */}
        <div style={styles.sidePanel}>
          <div style={styles.statBox}>
            <label>BATTERY</label>
            <div style={styles.value}>{telemetry.bat.toFixed(1)}%</div>
            <div style={styles.bar}><div style={{...styles.fill, width: `${telemetry.bat}%`}}></div></div>
          </div>
          
          <div style={styles.statBox}>
            <label>ALTITUDE</label>
            <div style={styles.value}>{telemetry.alt} m</div>
          </div>

          <div style={styles.statBox}>
            <label>AIRSPEED</label>
            <div style={styles.value}>{telemetry.speed} km/h</div>
          </div>

          <div style={styles.statBox}>
            <label>GPS COORDINATES</label>
            <div style={styles.mono}>{telemetry.lat.toFixed(4)}, {telemetry.lng.toFixed(4)}</div>
          </div>

          <div style={styles.consoleLog}>
            <p>> Scanning Sector 7...</p>
            <p>> No Heat Signatures Detected.</p>
            <p>> Wind Speed: 12 knots NW</p>
          </div>
        </div>

      </div>
    </div>
  );
};

// Styles
const styles = {
  container: { height: '100vh', background: '#000', color: '#0f0', fontFamily: 'monospace', display: 'flex', flexDirection: 'column' },
  topBar: { padding: '20px', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  header: { margin: 0, letterSpacing: '2px' },
  backBtn: { background: '#333', color: '#fff', border: 'none', padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' },
  grid: { flex: 1, display: 'flex', padding: '20px', gap: '20px' },
  videoBox: { flex: 3, border: '2px solid #333', position: 'relative', background: '#111', overflow: 'hidden' },
  fakeImage: { width: '100%', height: '100%', background: 'linear-gradient(45deg, #1a2a1a, #000)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  overlay: { position: 'absolute', top: '20px', left: '20px', right: '20px', display: 'flex', justifyContent: 'space-between', zIndex: 10 },
  recDot: { color: 'red', fontWeight: 'bold', animation: 'blink 1s infinite' },
  camName: { background: 'rgba(0,0,0,0.5)', padding: '2px 5px' },
  targetBox: { width: '100px', height: '100px', border: '2px dashed #0f0', position: 'absolute' }, // Would be cool to animate this moving
  sidePanel: { flex: 1, border: '1px solid #333', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' },
  statBox: { borderBottom: '1px solid #222', paddingBottom: '10px' },
  value: { fontSize: '24px', fontWeight: 'bold' },
  bar: { height: '5px', background: '#333', marginTop: '5px' },
  fill: { height: '100%', background: '#0f0' },
  mono: { fontSize: '14px', color: '#aaa' },
  consoleLog: { marginTop: 'auto', fontSize: '12px', color: '#00ff00', opacity: 0.7 }
};

// Add blink animation
const styleSheet = document.createElement("style");
styleSheet.innerText = `@keyframes blink { 50% { opacity: 0; } }`;
document.head.appendChild(styleSheet);

export default DroneFeed;