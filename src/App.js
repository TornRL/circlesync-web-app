import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import LoginPage from './pages/LoginPage';
import CompaniesPage from './pages/CompaniesPage';
import CompanyDetailsPage from './pages/CompanyDetailsPage';
import './styles/App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <LoginPage /> : <Navigate to="/companies" />} 
        />
        <Route 
          path="/companies" 
          element={user ? <CompaniesPage user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/company/:companyId" 
          element={user ? <CompanyDetailsPage user={user} /> : <Navigate to="/login" />} 
        />
        <Route path="/" element={<Navigate to="/companies" />} />
      </Routes>
    </Router>
  );
}

export default App;