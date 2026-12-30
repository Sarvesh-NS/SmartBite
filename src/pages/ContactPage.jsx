import { useState } from 'react';

export default function ContactPage({ user, sendMessage }) {
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (cleanName.length < 2) {
      setError('Please enter a valid name (at least 2 characters).');
      return;
    }
    if (!emailPattern.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 5) {
      setError('Message must be at least 5 characters.');
      return;
    }

    try {
      await sendMessage({
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
        date: new Date().toLocaleString()
      });
      setMessage('');
      setStatus('Thank you, ' + cleanName + '! Your message has been saved in db.json.');
    } catch (err) {
      setError('Could not save message. Make sure json-server is running (npm run server).');
    }
  }

  return (
    <div className="page">
      <h1 className="page-title">Contact Us</h1>
      <p className="page-subtitle">Have a question? Send us a message</p>

      <div className="grid-2">
        <div className="card">
          <h3>Restaurant Details</h3>
          <p><strong>Address:</strong> 42 Main Road, Indiranagar, Bengaluru</p>
          <p><strong>Phone:</strong> +91 98765 43210</p>
          <p><strong>Email:</strong> hello@smartbite.in</p>
          <p><strong>Opening Hours:</strong> 11:00 AM - 11:00 PM (All Days)</p>
        </div>

        <div className="card">
          <h3>Send a Message</h3>
          <form onSubmit={handleSubmit}>
            <label>Your Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

            <label>Your Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label>Message</label>
            <textarea
              rows="3"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message..."
              required
            />

            {error && <p className="msg-error">{error}</p>}
            <button type="submit" className="btn btn-full">Send Message</button>
          </form>
          {status && <p className="msg-success">{status}</p>}
        </div>
      </div>
    </div>
  );
}
