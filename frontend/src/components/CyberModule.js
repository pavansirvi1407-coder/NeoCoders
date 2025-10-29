import React, { useState } from 'react';
import axios from 'axios';
import './CyberModule.css';

function CyberModule({ user }) {
  const [formData, setFormData] = useState({
    incidentType: 'hacking',
    description: '',
    urgencyLevel: 'standard',
    amountLost: 0
  });
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/cyber/complaint', {
        userId: user.uid,
        ...formData
      });
      setComplaintId(response.data.complaintId);
      setSubmitted(true);
      alert('Complaint filed successfully! An ethical hacker will contact you soon.');
    } catch (err) {
      console.error('Error filing complaint:', err);
      alert('Error filing complaint. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="cyber-module">
        <h2>🔒 Cybersecurity Module</h2>
        <div className="success-message">
          <h3>✅ Complaint Filed Successfully!</h3>
          <p><strong>Complaint ID:</strong> {complaintId}</p>
          <p>A certified ethical hacker will contact you within:</p>
          <p className="eta">{formData.urgencyLevel === 'critical' ? '1 hour' : '24 hours'}</p>
          <ul>
            <li>Trace attacker</li>
            <li>Recover stolen funds</li>
            <li>Secure accounts</li>
            <li>File legal evidence</li>
          </ul>
          <button onClick={() => setSubmitted(false)}>File Another Complaint</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cyber-module">
      <h2>🔒 Cybersecurity Incident Report</h2>
      <p>Get direct help from certified ethical hackers recognized by the government of India</p>
      <form onSubmit={handleSubmit} className="cyber-form">
        <label>
          Incident Type:
          <select name="incidentType" onChange={handleChange} required>
            <option value="hacking">Account Hacked</option>
            <option value="theft">Money Stolen</option>
            <option value="phishing">Phishing/Scam</option>
            <option value="ransomware">Ransomware Attack</option>
            <option value="data_breach">Data Breach</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Urgency Level:
          <select name="urgencyLevel" onChange={handleChange} required>
            <option value="standard">Standard (Post-incident)</option>
            <option value="critical">Critical (Ongoing attack)</option>
          </select>
        </label>
        <label>
          Amount Lost (if applicable):
          <input
            type="number"
            name="amountLost"
            placeholder="₹0"
            onChange={handleChange}
          />
        </label>
        <label>
          Detailed Description:
          <textarea
            name="description"
            rows="6"
            placeholder="Describe what happened, when it happened, and any evidence you have..."
            onChange={handleChange}
            required
          />
        </label>
        <button type="submit" className="submit-btn">File Complaint</button>
      </form>
    </div>
  );
}

export default CyberModule;
