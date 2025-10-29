import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Register.css';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    guardianName: '',
    guardianPhone: '',
    language: 'en',
    allergies: ''
  });
  const [conditions, setConditions] = useState([]);
  const [conditionInput, setConditionInput] = useState('');
  const [medications, setMedications] = useState([]);
  const [medicationInput, setMedicationInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addCondition = () => {
    if (conditionInput.trim()) {
      setConditions([...conditions, conditionInput.trim()]);
      setConditionInput('');
    }
  };

  const addMedication = () => {
    if (medicationInput.trim()) {
      setMedications([...medications, medicationInput.trim()]);
      setMedicationInput('');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        ...formData,
        conditions,
        medications,
        allergies: formData.allergies.split(',').map(a => a.trim())
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/dashboard');
      }

    } catch (err) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Registration failed. Please try again.');
      }
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <h1>🛡️ AegisOne Network</h1>
        <h2>Register</h2>
        <form onSubmit={handleRegister}>
          <h3>Personal Information</h3>
          <input name="name" placeholder="Full Name" onChange={handleChange} required />
          <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password (min 6 characters)" onChange={handleChange} required />
          <input name="phone" placeholder="Phone Number" onChange={handleChange} required />
          <input name="age" type="number" placeholder="Age" onChange={handleChange} required />
          
          <h3>Guardian Information</h3>
          <input name="guardianName" placeholder="Guardian Name" onChange={handleChange} required />
          <input name="guardianPhone" placeholder="Guardian Phone" onChange={handleChange} required />
          
          <h3>Medical Information</h3>
          <div>
            <input value={conditionInput} onChange={e => setConditionInput(e.target.value)} placeholder="Add medical condition..." />
            <button type="button" style={{ background: '#e74c3c', color: 'white' }} onClick={addCondition}>Add</button>
            <ul>{conditions.map((c, idx) => <li key={idx}>{c}</li>)}</ul>
          </div>
          <div>
            <input value={medicationInput} onChange={e => setMedicationInput(e.target.value)} placeholder="Add medication..." />
            <button type="button" style={{ background: '#e74c3c', color: 'white' }} onClick={addMedication}>Add</button>
            <ul>{medications.map((m, idx) => <li key={idx}>{m}</li>)}</ul>
          </div>
          <input name="allergies" placeholder="Allergies (comma-separated)" onChange={handleChange} />
          
          <h3>Preferences</h3>
          <select name="language" onChange={handleChange}>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="ta">Tamil</option>
            <option value="te">Telugu</option>
            <option value="bn">Bengali</option>
          </select>
          
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>{loading ? 'Registering...' : 'Register'}</button>
        </form>
        <p>Already have an account? <Link to="/login">Login here</Link></p>
      </div>
    </div>
  );
}

export default Register;
