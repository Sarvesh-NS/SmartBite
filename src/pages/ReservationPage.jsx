import { useState } from 'react';

// Get today's date in local time (YYYY-MM-DD)
function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

// Table seat capacities
const tableSeats = {
  'Table 1 (Window - 2 Seats)': 2,
  'Table 2 (Window - 4 Seats)': 4,
  'Table 3 (Main Hall - 4 Seats)': 4,
  'Table 4 (Main Hall - 6 Seats)': 6,
  'Table 5 (Family - 8 Seats)': 8,
  'Table 6 (Terrace - 4 Seats)': 4
};

export default function ReservationPage({ user, reservations, bookTable, cancelBooking }) {
  const today = getTodayDate();

  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [email, setEmail] = useState(user.email || '');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('7:30 PM');
  const [guests, setGuests] = useState('4');
  const [table, setTable] = useState('Table 2 (Window - 4 Seats)');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleBook(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const phonePattern = /^[0-9]{10}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (cleanName.length < 2) {
      setError('Please enter a valid name (at least 2 characters).');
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
    if (!date || date < today) {
      setError('Please select today or a future date.');
      return;
    }
    if (Number(guests) > tableSeats[table]) {
      setError(table + ' only has ' + tableSeats[table] + ' seats. Please choose a bigger table.');
      return;
    }

    // Prevent double booking
    const exists = reservations.find(
      (r) => r.date === date && r.time === time && r.table === table
    );
    if (exists) {
      setError(table + ' is already booked for ' + date + ' at ' + time + '.');
      return;
    }

    const bookingData = {
      bookingId: 'RES' + Math.floor(1000 + Math.random() * 9000),
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      date,
      time,
      guests,
      table
    };

    try {
      const saved = await bookTable(bookingData);
      setMessage('Booking ' + saved.bookingId + ' confirmed for ' + saved.table + '!');
    } catch (err) {
      setError('Could not save booking. Make sure json-server is running (npm run server).');
    }
  }

  return (
    <div className="page">
      <h1 className="page-title">Book a Table</h1>
      <p className="page-subtitle">Reserve your seat in advance</p>

      <div className="grid-2">
        {/* Booking Form */}
        <div className="card">
          <h3>Reservation Form</h3>
          <form onSubmit={handleBook}>
            <label>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

            <label>Phone Number</label>
            <input type="tel" maxLength="10" value={phone} onChange={(e) => setPhone(e.target.value)} required />

            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label>Date</label>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />

            <label>Time Slot</label>
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              <option value="12:00 PM">12:00 PM</option>
              <option value="1:00 PM">1:00 PM</option>
              <option value="6:30 PM">6:30 PM</option>
              <option value="7:30 PM">7:30 PM</option>
              <option value="8:30 PM">8:30 PM</option>
              <option value="9:30 PM">9:30 PM</option>
            </select>

            <label>Number of Guests</label>
            <select value={guests} onChange={(e) => setGuests(e.target.value)}>
              <option value="2">2 Guests</option>
              <option value="4">4 Guests</option>
              <option value="6">6 Guests</option>
              <option value="8">8 Guests</option>
            </select>

            <label>Select Table</label>
            <select value={table} onChange={(e) => setTable(e.target.value)}>
              <option value="Table 1 (Window - 2 Seats)">Table 1 (Window - 2 Seats)</option>
              <option value="Table 2 (Window - 4 Seats)">Table 2 (Window - 4 Seats)</option>
              <option value="Table 3 (Main Hall - 4 Seats)">Table 3 (Main Hall - 4 Seats)</option>
              <option value="Table 4 (Main Hall - 6 Seats)">Table 4 (Main Hall - 6 Seats)</option>
              <option value="Table 5 (Family - 8 Seats)">Table 5 (Family - 8 Seats)</option>
              <option value="Table 6 (Terrace - 4 Seats)">Table 6 (Terrace - 4 Seats)</option>
            </select>

            {error && <p className="msg-error">{error}</p>}
            <button type="submit" className="btn btn-full">Confirm Booking</button>
          </form>
          {message && <p className="msg-success">{message}</p>}
        </div>

        {/* My Reservations List */}
        <div className="card">
          <h3>My Reservations ({reservations.length})</h3>
          {reservations.length === 0 ? (
            <p className="empty-text">No table bookings yet.</p>
          ) : (
            reservations.map((r) => (
              <div className="item-box" key={r.id}>
                <span className="badge">Confirmed</span>
                <h4>{r.table} ({r.bookingId || r.id})</h4>
                <p><strong>Name:</strong> {r.name} | <strong>Guests:</strong> {r.guests}</p>
                <p><strong>Date:</strong> {r.date} | <strong>Time:</strong> {r.time}</p>
                <p><strong>Phone:</strong> {r.phone}</p>
                <div className="action-row">
                  <button className="btn btn-danger btn-small" onClick={() => cancelBooking(r.id)}>
                    Cancel Booking
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
