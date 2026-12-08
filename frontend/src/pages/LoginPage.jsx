import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      if (isRegister) {
        await apiFetch('/auth/register', { method: 'POST', body: { name, email, password, phone } });
        setMessage('Registered successfully. Please login.');
        setIsRegister(false);
        setPassword('');
      } else {
        const data = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
        login(data.customer, data.token);
        navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.errors ? err.errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel narrow">
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
            <label>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </>
        )}
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>
      <p className="toggle" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
        {isRegister ? 'Already have an account? Login' : 'New customer? Register'}
      </p>
    </div>
  );
}
