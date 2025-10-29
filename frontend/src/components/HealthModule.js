import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HealthModule.css';

function HealthModule({ user, socket }) {
  const [vitals, setVitals] = useState({
    heartRate: 72,
    spo2: 98,
    temperature: 98.6,
    activity: 0
  });
  const [monitoring, setMonitoring] = useState(false);
  const [alertActive, setAlertActive] = useState(false);

  useEffect(() => {
    if (monitoring) {
      const interval = setInterval(() => {
        simulateVitals();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [monitoring]);

  const simulateVitals = async () => {
    const newVitals = {
      heartRate: Math.floor(Math.random() * 40) + 60,
      spo2: Math.floor(Math.random() * 5) + 95,
      temperature: (Math.random() * 2 + 97).toFixed(1),
      activity: Math.floor(Math.random() * 100)
    };
    setVitals(newVitals);

    try {
      const response = await axios.post('http://localhost:5000/api/health/vitals', {
        userId: user.uid,
        vitals: newVitals
      });
      if (response.data.anomalyDetected) {
        setAlertActive(true);
        handleAnomalyDetected(response.data);
      }
    } catch (err) {
      console.error('Error sending vitals:', err);
    }
  };

  const handleAnomalyDetected = (data) => {
    // Optional: play alarm, synthesize voice
    setTimeout(() => {
      const response = window.confirm(`Are you alright?\n\nPress OK if you're fine, Cancel if you need help`);
      handlePatientResponse(response ? 'yes' : 'no', data.alertId);
    }, 3000);
  };

  const handlePatientResponse = async (response, alertId) => {
    try {
      await axios.post('http://localhost:5000/api/health/confirm', {
        userId: user.uid,
        response,
        alertId
      });
      setAlertActive(false);
      if (response === 'yes') {
        alert('Alert cancelled - logged as false alarm');
      } else {
        alert('Guardian has been notified. Help is on the way!');
      }
    } catch (err) {
      console.error('Error handling response:', err);
    }
  };

  const startMonitoring = () => {
    setMonitoring(true);
    alert('Health monitoring started. Medical band connected.');
  };

  const stopMonitoring = () => {
    setMonitoring(false);
    alert('Health monitoring stopped.');
  };

  return (
    <div className="health-module">
      <h2>❤️ Health Emergency Module</h2>
      <div className="vitals-display">
        <h3>Current Vitals</h3>
        <div className="vital-card"><span className="vital-label">Heart Rate</span> <span className="vital-value">{vitals.heartRate} BPM</span></div>
        <div className="vital-card"><span className="vital-label">SpO2</span> <span className="vital-value">{vitals.spo2}%</span></div>
        <div className="vital-card"><span className="vital-label">Temperature</span> <span className="vital-value">{vitals.temperature}°F</span></div>
        <div className="vital-card"><span className="vital-label">Activity Level</span> <span className="vital-value">{vitals.activity} steps/hr</span></div>
      </div>
      {alertActive &&
        <div className="alert-banner">🚨 HEALTH ALERT ACTIVE - Guardian being notified</div>
      }
      <div className="monitoring-controls">
        {!monitoring ? (
          <button className="start-btn" onClick={startMonitoring}>Start Monitoring</button>
        ) : (
          <button className="stop-btn" onClick={stopMonitoring}>Stop Monitoring</button>
        )}
      </div>
      <div className="manual-sos">
        <h3>Manual Emergency Alert</h3>
        <button className="emergency-btn" onClick={() => handleAnomalyDetected({})}>🆘 EMERGENCY - CALL FOR HELP</button>
      </div>
    </div>
  );
}

export default HealthModule;
