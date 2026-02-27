// File: src/components/Reports.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Reports = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH DATA FROM BACKEND
  useEffect(() => {
    const fetchReports = async () => {
      try {
        // Get token if your backend requires auth
        const token = localStorage.getItem('token');
        
        const res = await axios.get('http://localhost:8000/api/reports', {
            headers: { Authorization: `Bearer ${token}` } 
        });
        
        setIncidents(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch reports:", err);
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>📂 CLASSIFIED INCIDENT LOGS</h1>
        <button onClick={() => navigate('/home')} style={styles.backBtn}>BACK TO COMMAND</button>
      </div>

      <div style={styles.tableContainer}>
        {loading ? (
          <div style={styles.loadingText}>ACCESSING SECURE ARCHIVES...</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.trHead}>
                <th style={styles.th}>INCIDENT ID</th>
                <th style={styles.th}>DATE / TIME</th>
                <th style={styles.th}>TYPE</th>
                <th style={styles.th}>LOCATION</th>
                <th style={styles.th}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {incidents.length > 0 ? (
                incidents.map((inc, index) => (
                  <tr key={index} style={styles.tr}>
                    <td style={styles.td}>{inc.incident_id}</td>
                    <td style={styles.td}>{inc.date}</td>
                    <td style={styles.tdType}>{inc.type}</td>
                    <td style={styles.td}>{inc.loc || 'Unknown Sector'}</td>
                    {/* Logic to colorize status */}
                    <td style={styles.tdStatus(inc.status || 'PENDING')}>
                        {inc.status || 'PENDING'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{...styles.td, textAlign: 'center', color: '#666'}}>
                    NO RECORDS FOUND IN DATABASE
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Styles
const styles = {
  container: { height: '100vh', backgroundColor: '#111827', color: '#e5e7eb', padding: '40px', fontFamily: '"Segoe UI", sans-serif', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #374151', paddingBottom: '20px' },
  backBtn: { padding: '10px 20px', background: 'transparent', border: '1px solid #6b7280', color: '#fff', cursor: 'pointer', borderRadius: '4px' },
  tableContainer: { background: '#1f2937', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.3)', minHeight: '400px' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  trHead: { background: '#111827', color: '#9ca3af', fontSize: '12px', letterSpacing: '1px' },
  th: { padding: '15px 20px', borderBottom: '1px solid #374151' },
  tr: { borderBottom: '1px solid #374151', transition: 'background 0.2s' },
  td: { padding: '15px 20px', fontSize: '14px' },
  tdType: { padding: '15px 20px', fontWeight: 'bold', color: '#fff', textTransform: 'uppercase' },
  loadingText: { padding: '50px', textAlign: 'center', color: '#4ade80', letterSpacing: '2px', animation: 'blink 1.5s infinite' },
  
  // Dynamic Status Color Logic
  tdStatus: (status) => ({
    padding: '15px 20px',
    fontWeight: 'bold',
    color: status === 'RESOLVED' ? '#34d399' : status === 'INVESTIGATING' ? '#fbbf24' : '#f87171'
  })
};

// Simple blink animation for loading text
const styleSheet = document.createElement("style");
styleSheet.innerText = `@keyframes blink { 50% { opacity: 0.5; } }`;
document.head.appendChild(styleSheet);

export default Reports;