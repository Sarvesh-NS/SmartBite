import { NavLink, useNavigate } from 'react-router-dom';

export default function Navbar({ user, cartCount, logoutUser }) {
  const navigate = useNavigate();

  function handleLogout() {
    logoutUser();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="nav-brand">SmartBite</div>

      <nav className="nav-links">
        <NavLink to="/home">Home</NavLink>
        <NavLink to="/menu">Menu</NavLink>
        <NavLink to="/cart">Cart ({cartCount})</NavLink>
        <NavLink to="/reservation">Reservation</NavLink>
        <NavLink to="/orders">My Orders</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>

      <div className="nav-right">
        <span className="nav-user">Hi, {user.name}</span>
        <button className="btn btn-gold btn-small" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
