// File: src/components/Dashboard.js
import React, { useState, useEffect, useRef } from 'react';
import Map, { Source, Layer } from 'react-map-gl';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import 'mapbox-gl/dist/mapbox-gl.css';

// YOUR TOKEN
const MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_TOKEN;

const Dashboard = () => {
  const navigate = useNavigate();
  const [viewState, setViewState] = useState({
    longitude: 77.5920, latitude: 12.9750, zoom: 14.5
  });
  const [heatmapData, setHeatmapData] = useState(null);
  const [routeData, setRouteData] = useState(null);
  
  const [alerts, setAlerts] = useState([]);
  const [latestPopup, setLatestPopup] = useState(null); 
  const [isSimulating, setIsSimulating] = useState(false);
  const prevAlertsRef = useRef([]);

  // Check Token on Load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) navigate('/');
  }, [navigate]);

  // DATA POLLING
  useEffect(() => {
    const interval = setInterval(() => {
      axios.get('http://localhost:8000/api/heatmap')
        .then(res => setHeatmapData(res.data)).catch(console.error);

      axios.get('http://localhost:8000/api/alerts')
        .then(res => {
          const newAlerts = res.data;
          if (newAlerts.length > 0 && JSON.stringify(newAlerts[0]) !== JSON.stringify(prevAlertsRef.current[0])) {
             triggerPopup(newAlerts[0]);
          }
          setAlerts(newAlerts);
          prevAlertsRef.current = newAlerts;
        }).catch(console.error);
    }, 2000); 
    return () => clearInterval(interval);
  }, []);

  const triggerPopup = (alert) => {
    setLatestPopup(alert);
    setTimeout(() => setLatestPopup(null), 4000);
  };

  // SIMULATION
  useEffect(() => {
    if (!isSimulating) return;
    const simInterval = setInterval(() => {
      axios.post('http://localhost:8000/api/simulate-event')
        .then(() => console.log("💥 Simulated New Event")).catch(console.error);
    }, 5000);
    return () => clearInterval(simInterval);
  }, [isSimulating]);

  const handleGenerateRoute = () => {
    axios.post(`http://localhost:8000/api/generate-route?start_lat=${viewState.latitude}&start_lon=${viewState.longitude}`)
      .then(res => setRouteData(res.data));
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      
      {/* POPUP */}
      {latestPopup && (
        <div style={styles.popupOverlay}>
          <div style={styles.popupCard}>
            <div style={styles.popupIcon}>⚠</div>
            <div>
              <div style={styles.popupTitle}>NEW THREAT DETECTED</div>
              <div style={styles.popupMsg}>{latestPopup.message}</div>
              <div style={styles.popupTime}>{latestPopup.time}</div>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <h2 style={styles.header}>⚔ COMMAND CENTER</h2>
        
        <div style={styles.controls}>
          <button onClick={() => setIsSimulating(!isSimulating)} style={isSimulating ? styles.simBtnActive : styles.simBtn}>
            {isSimulating ? "● SIMULATION ACTIVE" : "○ START SIMULATION"}
          </button>
          <button onClick={handleGenerateRoute} style={styles.routeBtn}>GENERATE PATROL ROUTE</button>
        </div>

        <h4 style={styles.feedHeader}>LIVE SENSOR ALERTS</h4>
        <div style={styles.feedContainer}>
          {alerts.map((alert, index) => (
            <div key={index} style={index === 0 ? styles.alertCardNew : styles.alertCard}>
              <div style={styles.alertHeader}>
                <span style={styles.alertIcon}>Target</span>
                <span style={styles.alertTime}>{alert.time}</span>
              </div>
              <div style={styles.alertMsg}>{alert.message}</div>
            </div>
          ))}
        </div>

        <button onClick={() => navigate('/home')} style={{...styles.logoutBtn, marginBottom: '10px', color: '#fff'}}>← BACK TO HOME</button>
        <button onClick={() => { localStorage.removeItem('token'); navigate('/'); }} style={styles.logoutBtn}>LOGOUT</button>
      </div>

      {/* MAP */}
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        {heatmapData && (
           <Source type="geojson" data={heatmapData}>
             <Layer id="risk-point" type="circle" paint={{ 'circle-radius': 18, 'circle-color': '#ff0000', 'circle-blur': 0.5, 'circle-opacity': 0.8, 'circle-stroke-width': 2, 'circle-stroke-color': '#fff'}} />
           </Source>
        )}
        {routeData && (
           <Source type="geojson" data={routeData}>
             <Layer id="route-line" type="line" layout={{ 'line-join': 'round', 'line-cap': 'round' }} paint={{ 'line-width': 6, 'line-color': ['get', 'color'], 'line-opacity': 0.9 }} />
           </Source>
        )}
      </Map>
    </div>
  );
};

// --- STYLES (Kept exactly as you had them) ---
const styles = {
  popupOverlay: { position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, animation: 'slideDown 0.5s ease-out' },
  popupCard: { background: 'rgba(220, 38, 38, 0.95)', color: 'white', padding: '20px 40px', borderRadius: '10px', display: 'flex', alignItems: 'center', boxShadow: '0 0 20px rgba(255, 0, 0, 0.6)', border: '2px solid #fff', minWidth: '400px' },
  popupIcon: { fontSize: '40px', marginRight: '20px' },
  popupTitle: { fontWeight: '900', fontSize: '18px', letterSpacing: '2px' },
  popupMsg: { fontSize: '16px', fontWeight: 'bold' },
  popupTime: { fontSize: '12px', opacity: 0.8 },
  sidebar: { width: '380px', background: '#111', color: 'white', padding: '25px', display: 'flex', flexDirection: 'column', boxShadow: '5px 0 15px rgba(0,0,0,0.5)', zIndex: 10 },
  header: { color: '#ff4444', letterSpacing: '3px', marginBottom: '30px', borderBottom: '2px solid #333', paddingBottom: '15px' },
  controls: { marginBottom: '30px' },
  simBtn: { width: '100%', padding: '12px', background: '#222', color: '#888', border: '1px solid #444', cursor: 'pointer', marginBottom: '10px', fontWeight: 'bold' },
  simBtnActive: { width: '100%', padding: '12px', background: '#333', color: '#0f0', border: '1px solid #0f0', cursor: 'pointer', marginBottom: '10px', fontWeight: 'bold', boxShadow: '0 0 10px rgba(0, 255, 0, 0.2)' },
  routeBtn: { width: '100%', padding: '15px', background: 'linear-gradient(45deg, #cc0000, #ff0000)', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', letterSpacing: '1px' },
  feedHeader: { color: '#888', marginBottom: '15px', letterSpacing: '1px', fontSize: '12px' },
  feedContainer: { flex: 1, overflowY: 'auto', paddingRight: '5px' },
  alertCard: { background: '#1a1a1a', borderLeft: '4px solid #555', padding: '15px', marginBottom: '10px', borderRadius: '4px', transition: 'all 0.3s ease' },
  alertCardNew: { background: 'rgba(50, 20, 20, 0.8)', borderLeft: '4px solid #ff0000', padding: '15px', marginBottom: '10px', borderRadius: '4px', boxShadow: '0 0 10px rgba(255,0,0,0.2)', animation: 'flash 1s' },
  alertHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '11px', color: '#aaa' },
  alertIcon: { fontWeight: 'bold', textTransform: 'uppercase' },
  alertMsg: { fontWeight: 'bold', fontSize: '14px', color: '#eee' },
  logoutBtn: { marginTop: 'auto', background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '12px' }
};

const styleSheet = document.createElement("style");
styleSheet.innerText = ` @keyframes slideDown { from { top: -100px; opacity: 0; } to { top: 20px; opacity: 1; } } @keyframes flash { 0% { background-color: #500; } 100% { background-color: #1a1a1a; } } `;
document.head.appendChild(styleSheet);

export default Dashboard;