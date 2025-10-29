import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';

import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import HealthModule from './components/HealthModule';
import SafetyModule from './components/SafetyModule';
import CyberModule from './components/CyberModule';
import HospitalDashboard from './components/HospitalDashboard';

const socket = io('http://localhost:5000');

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          const response = await axios.get('http://localhost:5000/api/auth/profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (response.data.success) {
            setUser(response.data.user);
            socket.emit('join_room', { userId: response.data.user.id });
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      
      setLoading(false);
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 24, fontWeight: 'bold' }}>
        Loading AegisOne...
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={user ? <Dashboard user={user} socket={socket} /> : <Navigate to="/login" />} />
        <Route path="/health" element={user ? <HealthModule user={user} socket={socket} /> : <Navigate to="/login" />} />
        <Route path="/safety" element={user ? <SafetyModule user={user} socket={socket} /> : <Navigate to="/login" />} />
        <Route path="/cyber" element={user ? <CyberModule user={user} /> : <Navigate to="/login" />} />
        <Route path="/hospital" element={<HospitalDashboard socket={socket} />} />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
