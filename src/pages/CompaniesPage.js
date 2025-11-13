// pages/CompaniesPage.js - UPDATED WITH DEBUG

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import Navbar from '../components/Navbar';
import '../styles/CompaniesPage.css';

function CompaniesPage({ user }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [userName, setUserName] = useState('');
  const navigate = useNavigate();

  const categories = [
    'All',
    'Workshops',
    'Art & Design',
    'Music & Dance',
    'Technology',
    'Sports & Fitness',
    'Food & Cooking',
    'Business & Networking',
    'Personal Development',
    'Other'
  ];

  useEffect(() => {
    fetchCompanies();
    fetchUserName();
  }, [user]);

  const fetchUserName = async () => {
    try {
      const q = query(collection(db, 'users'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        setUserName(`${userData.firstName} ${userData.lastName}`);
      } else {
        const q2 = query(collection(db, 'businesses'), where('userId', '==', user.uid));
        const querySnapshot2 = await getDocs(q2);
        if (!querySnapshot2.empty) {
          const businessData = querySnapshot2.docs[0].data();
          setUserName(businessData.businessName);
        }
      }
    } catch (err) {
      console.error('Error fetching user name:', err);
    }
  };

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      console.log('Fetching businesses from Firestore...');
      
      // Try to get all businesses
      const businessesRef = collection(db, 'businesses');
      const querySnapshot = await getDocs(businessesRef);
      
      console.log('Query successful. Found', querySnapshot.size, 'businesses');
      
      const data = querySnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((company) => company.isPublic !== false);
      
      console.log('Filtered to', data.length, 'public businesses');
      setCompanies(data);
    } catch (err) {
      console.error('Error fetching companies:', err);
      console.error('Error code:', err.code);
      console.error('Error message:', err.message);
      alert('Error loading businesses. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCompany = (companyId) => {
    navigate(`/company/${companyId}`);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  const filteredCompanies = companies.filter((company) => {
    const matchesSearch = company.businessName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || company.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="companies-page">
      <Navbar user={user} onLogout={handleLogout} userName={userName} />
      
      <div className="hero-section">
        <div className="hero-content">
          <h1>Discover Events & Workshops</h1>
          <p>Find amazing workshops and events happening near you</p>
          <div className="search-bar-hero">
            <input
              type="text"
              placeholder="🔍 Search workshops, classes, events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="companies-container">
        <div className="filters-section">
          <h3>Categories</h3>
          <div className="categories-filter">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="loading-text">Loading events...</p>
        ) : filteredCompanies.length === 0 ? (
          <div className="no-data">
            <p>🔍 No events found</p>
            <p className="no-data-subtitle">Try adjusting your search or category filters</p>
          </div>
        ) : (
          <>
            <p className="results-count">Showing {filteredCompanies.length} event{filteredCompanies.length !== 1 ? 's' : ''}</p>
            <div className="companies-grid">
              {filteredCompanies.map((company) => (
                <div
                  key={company.id}
                  className="company-card"
                  onClick={() => handleSelectCompany(company.id)}
                >
                  <div className="card-image-container">
                    <img 
                      src={company.banner || 'https://via.placeholder.com/400x250'} 
                      alt={company.businessName} 
                      className="company-image" 
                    />
                    <span className="category-badge">{company.category}</span>
                  </div>
                  <div className="company-info">
                    <h3>{company.businessName}</h3>
                    <p className="company-description">{company.about || 'No description available'}</p>
                    <div className="card-footer">
                      <span className="event-count">📅 {company.eventCount || 0} events</span>
                      <span className="arrow">→</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CompaniesPage;