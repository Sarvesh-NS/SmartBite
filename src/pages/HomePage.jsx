import { Link } from 'react-router-dom';

export default function HomePage({ user, menuCount, cartCount, orderCount, bookingCount }) {
  return (
    <div className="page">
      {/* Welcome & Main Goal */}
      <div className="hero">
        <div className="hero-text">
          <h1>Welcome, {user.name}!</h1>
          <div className="goal-box">
            <h3>Main Goal of SmartBite</h3>
            <p>
              SmartBite helps customers avoid waiting in queues. You can browse
              the menu, order food online with automatic GST billing, track order
              status, and book a table in advance — all saved in <strong>db.json</strong>.
            </p>
          </div>
          <div className="hero-buttons">
            <Link to="/menu" className="btn">Order Food</Link>
            <Link to="/reservation" className="btn btn-gold">Book a Table</Link>
          </div>
        </div>

        <div className="hero-image">
          <img src="/briyani.jpg" alt="Chicken Dum Biryani" />
        </div>
      </div>

      {/* Simple Summary Numbers */}
      <div className="stats-grid">
        <div className="stat-box">
          <h2>{menuCount}</h2>
          <p>Menu Items</p>
        </div>
        <div className="stat-box">
          <h2>{cartCount}</h2>
          <p>Items in Cart</p>
        </div>
        <div className="stat-box">
          <h2>{orderCount}</h2>
          <p>Total Orders</p>
        </div>
        <div className="stat-box">
          <h2>{bookingCount}</h2>
          <p>Table Bookings</p>
        </div>
      </div>

      {/* User Choice Cards */}
      <h2 className="page-title">What Would You Like To Do?</h2>
      <p className="page-subtitle">Select an option below to go to that page</p>

      <div className="grid-3">
        <div className="card">
          <h3>1. Food Menu</h3>
          <p>Search dishes, filter by category, and add food to your cart.</p>
          <Link to="/menu" className="btn btn-small">Go to Menu</Link>
        </div>
        <div className="card">
          <h3>2. Cart &amp; Checkout</h3>
          <p>Update quantities, apply SMART10 coupon, and place your order.</p>
          <Link to="/cart" className="btn btn-small">Open Cart</Link>
        </div>
        <div className="card">
          <h3>3. Table Reservation</h3>
          <p>Choose your date, time slot, guests, and table number.</p>
          <Link to="/reservation" className="btn btn-small">Book Table</Link>
        </div>
        <div className="card">
          <h3>4. My Orders</h3>
          <p>Check your recent orders and update their delivery status.</p>
          <Link to="/orders" className="btn btn-small">View Orders</Link>
        </div>
        <div className="card">
          <h3>5. Contact Us</h3>
          <p>View our address, phone, timings, or send a message.</p>
          <Link to="/contact" className="btn btn-small">Contact</Link>
        </div>
      </div>
    </div>
  );
}
