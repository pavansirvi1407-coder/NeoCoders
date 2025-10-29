import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import axios from 'axios';
import './Dashboard.css';

function Dashboard({ user, socket }) {
  const [userData, setUserData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const navigate = useNavigate();
  const auth = getAuth();

  useEffect(() => {
    fetchUserData();
    socket.on('guardian_notified', () => {
      alert('Health Emergency Alert Received!');
      fetchAlerts();
    });
    socket.on('emergency_nearby', (data) => {
      if (window.confirm(`Emergency nearby: ${data.message}. Can you help?`)) {
        window.open(`https://maps.google.com/?q=${data.location.lat},${data.location.lng}`);
      }
    });
    return () => {
      socket.off('guardian_notified');
      socket.off('emergency_nearby');
    };
  }, [socket]);

  const fetchUserData = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        uid: user.uid
      });
      setUserData(response.data.user);
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  };

  const fetchAlerts = async () => {
    // Future: Fetch recent alerts for user from the backend
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (!userData) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🛡️ AegisOne Network</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>
      <div className="welcome-section">
        <h2>Welcome, {userData.name}!</h2>
        <p>Your safety companion is active 24/7</p>
      </div>
      <div className="modules-grid">
        <div className="module-card health" onClick={() => navigate('/health')}>
          <h3>❤️ Health Emergency</h3>
          <p>Medical monitoring & emergency response</p>
          <button>Open Health Module</button>
        </div>
        <div className="module-card safety" onClick={() => navigate('/safety')}>
          <h3>🚨 Personal Safety</h3>
          <p>SOS alerts & community protection</p>
          <button>Open Safety Module</button>
        </div>
        <div className="module-card cyber" onClick={() => navigate('/cyber')}>
          <h3>🔒 Cybersecurity</h3>
          <p>Report cyber incidents & get expert help</p>
          <button>Open Cyber Module</button>
        </div>
      </div>
      <div className="quick-stats">
        <h3>Your Profile</h3>
        <p><strong>Guardian:</strong> {userData.guardianName} ({userData.guardianPhone})</p>
        <p><strong>Language:</strong> {userData.preferredLanguage}</p>
        <p><strong>Medical Conditions:</strong> {userData.medicalHistory?.conditions?.join(', ') || 'None'}</p>
      </div>
    </div>
  );
}

export default Dashboard;
