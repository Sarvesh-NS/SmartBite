import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import ReservationPage from './pages/ReservationPage';
import OrdersPage from './pages/OrdersPage';
import ContactPage from './pages/ContactPage';

// Local json-server URL connected to db.json
const API_URL = 'http://localhost:3000';

export default function App() {
  // Simple React state variables
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('sb_user')) || null);
  const [users, setUsers] = useState([]);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [connected, setConnected] = useState(false);

  // Load all data from db.json when app opens
  useEffect(() => {
    async function loadData() {
      try {
        const menuRes = await fetch(API_URL + '/menu', { cache: 'no-store' });
        if (!menuRes.ok) throw new Error('Server error');

        setMenu(await menuRes.json());
        setUsers(await (await fetch(API_URL + '/users', { cache: 'no-store' })).json());
        setCart(await (await fetch(API_URL + '/cart', { cache: 'no-store' })).json());
        setOrders(await (await fetch(API_URL + '/orders', { cache: 'no-store' })).json());
        setReservations(await (await fetch(API_URL + '/reservations', { cache: 'no-store' })).json());
        setConnected(true);
      } catch (err) {
        setConnected(false);
        alert('Please start json-server using: npm run server');
      }
    }
    loadData();
  }, []);

  // Save logged-in user
  function loginUser(foundUser) {
    setUser(foundUser);
    localStorage.setItem('sb_user', JSON.stringify(foundUser));
  }

  // Logout user
  function logoutUser() {
    setUser(null);
    localStorage.removeItem('sb_user');
  }

  // Sign up new user and save to db.json
  async function signupUser(newUserData) {
    const res = await fetch(API_URL + '/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUserData)
    });
    if (!res.ok) throw new Error('Could not save user to db.json.');
    const savedUser = await res.json();
    setUsers([...users, savedUser]);
    loginUser(savedUser);
  }

  // Add item to cart and save to db.json
  async function addToCart(dish) {
    try {
      const existing = cart.find((item) => String(item.itemId) === String(dish.id));

      if (existing) {
        const newQty = existing.qty + 1;
        const res = await fetch(API_URL + '/cart/' + existing.id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qty: newQty })
        });
        if (!res.ok) throw new Error('Could not update cart.');
        setCart(cart.map((item) => (item.id === existing.id ? { ...item, qty: newQty } : item)));
      } else {
        const res = await fetch(API_URL + '/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            itemId: String(dish.id),
            name: dish.name,
            price: dish.price,
            qty: 1
          })
        });
        if (!res.ok) throw new Error('Could not add item to cart.');
        // Use savedItem returned by json-server (has the real id)
        const savedItem = await res.json();
        setCart([...cart, savedItem]);
      }
      alert(dish.name + ' added to cart!');
    } catch (err) {
      alert('Database error: Make sure json-server is running (npm run server).');
    }
  }

  // Increase or decrease quantity in cart
  async function changeQty(cartId, change) {
    try {
      const item = cart.find((c) => c.id === cartId);
      if (!item) return;

      const newQty = item.qty + change;
      if (newQty <= 0) {
        const res = await fetch(API_URL + '/cart/' + cartId, { method: 'DELETE' });
        if (!res.ok) throw new Error('Could not remove item.');
        setCart(cart.filter((c) => c.id !== cartId));
      } else {
        const res = await fetch(API_URL + '/cart/' + cartId, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qty: newQty })
        });
        if (!res.ok) throw new Error('Could not update quantity.');
        setCart(cart.map((c) => (c.id === cartId ? { ...c, qty: newQty } : c)));
      }
    } catch (err) {
      alert('Database error: Could not update cart.');
    }
  }

  // Remove item from cart
  async function removeItem(cartId) {
    try {
      const res = await fetch(API_URL + '/cart/' + cartId, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not remove item.');
      setCart(cart.filter((c) => c.id !== cartId));
    } catch (err) {
      alert('Database error: Could not remove item.');
    }
  }

  // Place order and clear cart in db.json
  async function placeOrder(orderData) {
    const res = await fetch(API_URL + '/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    if (!res.ok) throw new Error('Could not save order to db.json.');
    const savedOrder = await res.json();

    // Delete each cart item from db.json
    for (let i = 0; i < cart.length; i++) {
      await fetch(API_URL + '/cart/' + cart[i].id, { method: 'DELETE' });
    }

    setOrders([savedOrder, ...orders]);
    setCart([]);
    return savedOrder;
  }

  // Move order to next status
  async function nextOrderStatus(order) {
    try {
      let nextStatus = 'Delivered';
      if (order.status === 'Confirmed') {
        nextStatus = 'Preparing';
      } else if (order.status === 'Preparing') {
        nextStatus = order.orderType === 'Delivery' ? 'Out for Delivery' : 'Ready';
      } else {
        nextStatus = order.orderType === 'Delivery' ? 'Delivered' : 'Completed';
      }

      const res = await fetch(API_URL + '/orders/' + order.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (!res.ok) throw new Error('Could not update status.');

      setOrders(orders.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
    } catch (err) {
      alert('Database error: Could not update order status.');
    }
  }

  // Delete order from db.json
  async function deleteOrder(orderId) {
    try {
      const res = await fetch(API_URL + '/orders/' + orderId, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete order.');
      setOrders(orders.filter((o) => o.id !== orderId));
    } catch (err) {
      alert('Database error: Could not delete order.');
    }
  }

  // Book table and save to db.json
  async function bookTable(bookingData) {
    const res = await fetch(API_URL + '/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    if (!res.ok) throw new Error('Could not save reservation to db.json.');
    const savedBooking = await res.json();
    setReservations([savedBooking, ...reservations]);
    return savedBooking;
  }

  // Cancel table booking
  async function cancelBooking(bookingId) {
    try {
      const res = await fetch(API_URL + '/reservations/' + bookingId, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not cancel booking.');
      setReservations(reservations.filter((r) => r.id !== bookingId));
    } catch (err) {
      alert('Database error: Could not cancel booking.');
    }
  }

  // Save contact message to db.json
  async function sendMessage(msgData) {
    const res = await fetch(API_URL + '/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msgData)
    });
    if (!res.ok) throw new Error('Could not save message to db.json.');
  }

  // Count total items in cart for Navbar
  let cartCount = 0;
  for (let i = 0; i < cart.length; i++) {
    cartCount = cartCount + cart[i].qty;
  }

  return (
    <div className="app">
      {/* Show Navbar only after login */}
      {user && <Navbar user={user} cartCount={cartCount} logoutUser={logoutUser} />}

      <main className="main-content">
        <Routes>
          {/* 1st Opening Page: Login / Sign Up */}
          <Route
            path="/"
            element={
              user ? (
                <Navigate to="/home" />
              ) : (
                <AuthPage users={users} loginUser={loginUser} signupUser={signupUser} />
              )
            }
          />

          {/* Protected Pages (redirect to Login if not logged in) */}
          <Route
            path="/home"
            element={
              user ? (
                <HomePage
                  user={user}
                  menuCount={menu.length}
                  cartCount={cartCount}
                  orderCount={orders.length}
                  bookingCount={reservations.length}
                />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/menu"
            element={user ? <MenuPage menu={menu} addToCart={addToCart} /> : <Navigate to="/" />}
          />
          <Route
            path="/cart"
            element={
              user ? (
                <CartPage
                  user={user}
                  cart={cart}
                  changeQty={changeQty}
                  removeItem={removeItem}
                  placeOrder={placeOrder}
                />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/reservation"
            element={
              user ? (
                <ReservationPage
                  user={user}
                  reservations={reservations}
                  bookTable={bookTable}
                  cancelBooking={cancelBooking}
                />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/orders"
            element={
              user ? (
                <OrdersPage
                  orders={orders}
                  nextOrderStatus={nextOrderStatus}
                  deleteOrder={deleteOrder}
                />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/contact"
            element={user ? <ContactPage user={user} sendMessage={sendMessage} /> : <Navigate to="/" />}
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <Footer connected={connected} />
    </div>
  );
}
