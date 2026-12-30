import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function CartPage({ user, cart, changeQty, removeItem, placeOrder }) {
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponMsg, setCouponMsg] = useState('');

  // Checkout form state
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [orderType, setOrderType] = useState('Delivery');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('Cash on Delivery');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Simple bill calculation
  let subtotal = 0;
  for (let i = 0; i < cart.length; i++) {
    subtotal = subtotal + cart[i].price * cart[i].qty;
  }
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const gst = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + gst;

  function applyCoupon() {
    if (couponInput.trim().toUpperCase() === 'SMART10') {
      setCouponApplied(true);
      setCouponMsg('Coupon SMART10 applied! 10% off.');
    } else {
      setCouponApplied(false);
      setCouponMsg('Invalid coupon code. Try SMART10.');
    }
  }

  async function handleOrder(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();
    const phonePattern = /^[0-9]{10}$/;

    if (cart.length === 0) {
      setError('Your cart is empty! Add items from Menu first.');
      return;
    }
    if (cleanName.length < 2) {
      setError('Please enter a valid name (at least 2 characters).');
      return;
    }
    if (!phonePattern.test(cleanPhone)) {
      setError('Phone number must contain exactly 10 digits.');
      return;
    }
    if (orderType === 'Delivery' && cleanAddress.length < 5) {
      setError('Please enter a complete delivery address (at least 5 characters).');
      return;
    }

    const orderData = {
      orderId: 'ORD' + Math.floor(1000 + Math.random() * 9000),
      customerName: cleanName,
      phone: cleanPhone,
      orderType: orderType,
      address: orderType === 'Delivery' ? cleanAddress : orderType,
      payment: payment,
      items: cart.map((item) => item.name + ' (x' + item.qty + ')'),
      total: total,
      status: 'Confirmed',
      date: new Date().toLocaleString()
    };

    try {
      const saved = await placeOrder(orderData);
      setCouponApplied(false);
      setCouponInput('');
      setCouponMsg('');
      setAddress('');
      setMessage('Order ' + saved.orderId + ' placed successfully! Total: ₹' + saved.total);
    } catch (err) {
      setError('Could not save order. Make sure json-server is running (npm run server).');
    }
  }

  return (
    <div className="page">
      <h1 className="page-title">Your Cart &amp; Checkout</h1>
      <p className="page-subtitle">Review your items and place your order</p>

      <div className="grid-2">
        {/* Left: Cart Items & Bill */}
        <div className="card">
          <h3>Cart Items</h3>
          {cart.length === 0 ? (
            <p className="empty-text">Your cart is empty. Add food from the menu!</p>
          ) : (
            cart.map((item) => (
              <div className="cart-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <p>₹{item.price} x {item.qty} = ₹{item.price * item.qty}</p>
                </div>
                <div className="qty-row">
                  <button className="btn btn-outline btn-small" onClick={() => changeQty(item.id, -1)}>-</button>
                  <span>{item.qty}</span>
                  <button className="btn btn-outline btn-small" onClick={() => changeQty(item.id, 1)}>+</button>
                  <button className="btn btn-danger btn-small" onClick={() => removeItem(item.id)}>X</button>
                </div>
              </div>
            ))
          )}

          {/* Coupon Code */}
          <div className="coupon-row">
            <input
              type="text"
              placeholder="Coupon code (try SMART10)"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
            />
            <button type="button" className="btn btn-gold btn-small" onClick={applyCoupon}>
              Apply
            </button>
          </div>
          {couponMsg && <p className={couponApplied ? 'msg-success' : 'msg-error'}>{couponMsg}</p>}

          {/* Bill Summary */}
          <div className="bill-box">
            <p><span>Subtotal:</span><span>₹{subtotal}</span></p>
            <p><span>Discount:</span><span>-₹{discount}</span></p>
            <p><span>GST (5%):</span><span>₹{gst}</span></p>
            <p className="grand-total"><span>Total:</span><span>₹{total}</span></p>
          </div>

          <div className="action-row">
            <Link to="/menu" className="btn btn-outline btn-small">← Add More Food</Link>
          </div>
        </div>

        {/* Right: Checkout Form */}
        <div className="card">
          <h3>Customer Details</h3>
          <form onSubmit={handleOrder}>
            <label>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

            <label>Phone Number</label>
            <input type="tel" maxLength="10" value={phone} onChange={(e) => setPhone(e.target.value)} required />

            <label>Order Type</label>
            <select value={orderType} onChange={(e) => setOrderType(e.target.value)}>
              <option value="Delivery">Home Delivery</option>
              <option value="Takeaway">Takeaway</option>
              <option value="Dine-In">Dine-In</option>
            </select>

            {orderType === 'Delivery' && (
              <>
                <label>Delivery Address</label>
                <textarea rows="3" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter full address" />
              </>
            )}

            <label>Payment Method</label>
            <select value={payment} onChange={(e) => setPayment(e.target.value)}>
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="UPI">UPI (GPay / PhonePe)</option>
              <option value="Card">Debit / Credit Card</option>
            </select>

            {error && <p className="msg-error">{error}</p>}
            <button type="submit" className="btn btn-full">Place Order</button>
          </form>

          {message && (
            <div className="center-box">
              <p className="msg-success">{message}</p>
              <Link to="/orders" className="btn btn-gold btn-small">Track Order →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
