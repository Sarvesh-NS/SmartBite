import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthPage({ users, loginUser, signupUser }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [error, setError] = useState('');

  // Login inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign up inputs
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleLogin(e) {
    e.preventDefault();
    setError('');

    const cleanEmail = loginEmail.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (loginPassword.trim() === '') {
      setError('Please enter your password.');
      return;
    }

    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === loginPassword
    );
    if (!found) {
      setError('Invalid email or password.');
      return;
    }
    loginUser(found);
    navigate('/home');
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const phonePattern = /^[0-9]{10}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (cleanName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!phonePattern.test(cleanPhone)) {
      setError('Phone number must contain exactly 10 digits.');
      return;
    }
    if (!emailPattern.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const exists = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      setError('This email is already registered.');
      return;
    }

    try {
      await signupUser({ name: cleanName, phone: cleanPhone, email: cleanEmail, password });
      navigate('/home');
    } catch (err) {
      setError('Could not save account. Make sure json-server is running (npm run server).');
    }
  }

  return (
    <div className="auth-container">
      <div className="card auth-box">
        <div className="auth-header">
          <h1>SmartBite</h1>
          <p>Restaurant Table Reservation &amp; Food Ordering</p>
        </div>

        {/* Toggle Buttons */}
        <div className="tab-row">
          <button
            type="button"
            className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setError(''); }}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => { setTab('signup'); setError(''); }}
          >
            Sign Up
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            {error && <p className="msg-error">{error}</p>}
            <button type="submit" className="btn btn-full">Login</button>

            <div className="demo-box">
              <strong>Demo Login:</strong><br />
              Email: demo@smartbite.com<br />
              Password: 123456
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignup}>
            <label>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              maxLength="10"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              required
            />

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />

            {error && <p className="msg-error">{error}</p>}
            <button type="submit" className="btn btn-full">Create Account</button>
          </form>
        )}
      </div>
    </div>
  );
}
