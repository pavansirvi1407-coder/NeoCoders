import React, { useState } from 'react';
import axios from 'axios';
import './SafetyModule.css';

function SafetyModule({ user, socket }) {
  const [safetyMode, setSafetyMode] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const activateSafetyMode = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          address: 'Fetching address...'
        };
        setCurrentLocation(location);

        try {
          const response = await axios.post('http://localhost:5000/api/safety/activate', {
            userId: user.uid,
            location
          });
          setSessionId(response.data.sessionId);
          setSafetyMode(true);
          alert('Safety Mode Activated! Your location is being shared with police headquarters.');
          startLocationTracking(location);
        } catch (err) {
          console.error('Error activating safety mode:', err);
        }
      });
    } else {
      alert('Geolocation is not supported by your browser');
    }
  };

  const startLocationTracking = () => {
    const trackingInterval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          socket.emit('location_update', {
            userId: user.uid,
            location
          });
        });
      }
    }, 30000);

    window.trackingInterval = trackingInterval;
  };

  const deactivateSafetyMode = () => {
    clearInterval(window.trackingInterval);
    setSafetyMode(false);
    alert('Safety Mode Deactivated');
  };

  const triggerSOS = async () => {
    if (!currentLocation) {
      alert('Getting your location...');
      navigator.geolocation.getCurrentPosition(async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          address: 'Current Location'
        };
        sendSOSAlert(location);
      });
    } else {
      sendSOSAlert(currentLocation);
    }
  };

  const sendSOSAlert = async (location) => {
    const emergencyType = prompt('Select emergency type:\n1. Harassment\n2. Attack\n3. Kidnapping\n4. Theft\n5. Other');
    const types = {
      '1': 'harassment',
      '2': 'attack',
      '3': 'kidnapping',
      '4': 'theft',
      '5': 'other'
    };
    try {
      await axios.post('http://localhost:5000/api/safety/sos', {
        userId: user.uid,
        location,
        emergencyType: types[emergencyType] || 'other'
      });
      alert('🚨 SOS SENT!\n\n✅ Guardian notified\n✅ Nearby users alerted\n✅ Police dispatched\n\nHelp is on the way!');
    } catch (err) {
      console.error('Error sending SOS:', err);
      alert('Error sending SOS. Please call emergency services directly.');
    }
  };

  return (
    <div className="safety-module">
      <h2>🚨 Personal Safety Module</h2>
      <div className="safety-status">
        {safetyMode ? (
          <div className="status-active">
            <h3>✅ Safety Mode Active</h3>
            <p>Your location is being tracked by police headquarters</p>
            <button onClick={deactivateSafetyMode} className="deactivate-btn">Deactivate Safety Mode</button>
          </div>
        ) : (
          <div className="status-inactive">
            <h3>🔒 Safety Mode Inactive</h3>
            <p>Activate safety mode when going out at night or feeling unsafe</p>
            <button onClick={activateSafetyMode} className="activate-btn">Activate Safety Mode</button>
          </div>
        )}
      </div>
      <div className="sos-section">
        <h3>Emergency SOS</h3>
        <p>Press this button if you're in immediate danger</p>
        <button className="sos-btn" onClick={triggerSOS}>🆘 SEND SOS ALERT</button>
        <p className="sos-info">
          This will notify:
          <br />• Your guardian
          <br />• Nearby app users (1-2km)
          <br />• Nearest police station
          <br />• Scan nearby devices for evidence
        </p>
      </div>
      {currentLocation &&
        <div className="location-display">
          <h3>Your Current Location</h3>
          <p>Lat: {currentLocation.lat}</p>
          <p>Lng: {currentLocation.lng}</p>
          <a
            href={`https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`}
            target="_blank"
            rel="noopener noreferrer">
            View on Google Maps
          </a>
        </div>
      }
    </div>
  );
}

export default SafetyModule;
