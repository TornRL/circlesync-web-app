import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import '../styles/Navbar.css';

function Navbar({ user, onLogout, userName }) {
  const navigate = useNavigate();
  const [isBusiness, setIsBusiness] = useState(false);
  const [businessId, setBusinessId] = useState(null);

  useEffect(() => {
    checkIfBusiness();
  }, [user]);

  const checkIfBusiness = async () => {
    try {
      const q = query(collection(db, 'businesses'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        setIsBusiness(true);
        setBusinessId(querySnapshot.docs[0].id);
      }
    } catch (err) {
      console.error('Error checking user type:', err);
    }
  };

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
        {isBusiness && businessId && (
          <button className="dashboard-btn" onClick={() => navigate(`/company/${businessId}?mode=edit`)}>
            📊 Dashboard
          </button>
        )}
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
