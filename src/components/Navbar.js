import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

function Navbar({ user, onLogout, userName }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h1 className="logo" onClick={() => navigate('/companies')}>
          CircleSync
        </h1>
      </div>
      
      <div className="navbar-right">
        <span className="user-name">{userName}</span>
        <span className="user-email">{user.email}</span>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;