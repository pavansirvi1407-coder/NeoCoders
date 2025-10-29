import React, { useState, useEffect } from 'react';
import './HospitalDashboard.css';

function HospitalDashboard({ socket }) {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    socket.on('hospitals_notified', fetchAlerts);
    fetchAlerts();
    return () => {
      socket.off('hospitals_notified');
    };
  }, [socket]);

  const fetchAlerts = () => {
    const mockAlerts = [
      {
        id: '1',
        patientName: 'Ramesh Kumar',
        age: 68,
        emergency: 'Cardiac Event',
        heartRate: 145,
        spo2: 88,
        location: '123 MG Road, Bangalore',
        distance: '2.3 km',
        eta: '8 minutes',
        medicalHistory: ['Diabetes', 'Hypertension'],
        medications: ['Metformin', 'Amlodipine'],
        allergies: ['Penicillin']
      }
    ];
    setAlerts(mockAlerts);
  };

  const acceptAlert = (alertId) => {
    alert(`Ambulance dispatched for alert ${alertId}!`);
    setAlerts(alerts.filter(a => a.id !== alertId));
  };

  return (
    <div className="hospital-dashboard">
      <h2>🏥 Hospital Emergency Dashboard</h2>
      <div className="hospital-stats">
        <div className="stat-card"><h3>{alerts.length}</h3><p>Pending Alerts</p></div>
        <div className="stat-card"><h3>2</h3><p>Ambulances Available</p></div>
        <div className="stat-card"><h3>5</h3><p>Doctors On Duty</p></div>
      </div>
      <div className="alerts-list">
        <h3>Emergency Alerts</h3>
        {alerts.length === 0 ? (
          <p>No pending alerts</p>
        ) : (
          alerts.map(alert => (
            <div key={alert.id} className="alert-card">
              <div className="alert-header">
                <h4>🚨 {alert.emergency}</h4>
                <span className="alert-distance">{alert.distance} away</span>
              </div>
              <div className="patient-info">
                <p><strong>Patient:</strong> {alert.patientName}, {alert.age} years</p>
                <p><strong>Location:</strong> {alert.location}</p>
                <p><strong>ETA:</strong> {alert.eta}</p>
              </div>
              <div className="vitals-info">
                <span className="vital">❤️ {alert.heartRate} BPM</span>
                <span className="vital">🫁 {alert.spo2}% SpO2</span>
              </div>
              <div className="medical-info">
                <p><strong>Conditions:</strong> {alert.medicalHistory.join(', ')}</p>
                <p><strong>Medications:</strong> {alert.medications.join(', ')}</p>
                <p><strong>Allergies:</strong> {alert.allergies.join(', ')}</p>
              </div>
              <div className="alert-actions">
                <button className="accept-btn" onClick={() => acceptAlert(alert.id)}>✅ Accept & Dispatch Ambulance</button>
                <button className="reject-btn">❌ Cannot Accept</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default HospitalDashboard;
