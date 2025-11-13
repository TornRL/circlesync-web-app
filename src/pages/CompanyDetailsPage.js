import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import Navbar from '../components/Navbar';
import '../styles/CompanyDetailsPage.css';

function CompanyDetailsPage({ user }) {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    fetchCompanyDetails();
    fetchUserName();
  }, [companyId, user]);

  const fetchUserName = async () => {
    try {
      const q = query(collection(db, 'users'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        setUserName(`${userData.firstName} ${userData.lastName}`);
      }
    } catch (err) {
      console.error('Error fetching user name:', err);
    }
  };

  const fetchCompanyDetails = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'companies', companyId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setCompany({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (err) {
      console.error('Error fetching company details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  if (loading) {
    return (
      <div className="company-details-page">
        <Navbar user={user} onLogout={handleLogout} userName={userName} />
        <p className="loading-text">Loading company details...</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="company-details-page">
        <Navbar user={user} onLogout={handleLogout} userName={userName} />
        <p className="error-text">Company not found</p>
      </div>
    );
  }

  return (
    <div className="company-details-page">
      <Navbar user={user} onLogout={handleLogout} userName={userName} />
      
      <button className="back-btn" onClick={() => navigate('/companies')}>
        ← Back to Companies
      </button>

      <div className="details-container">
        <div className="company-header">
          <img src={company.image} alt={company.name} className="header-image" />
          <div className="company-header-info">
            <h1>{company.name}</h1>
            <p className="description">{company.description}</p>
            <p className="category">📂 {company.category}</p>
            <p className="contact">📧 {company.email}</p>
            <p className="website">🌐 {company.website}</p>
          </div>
        </div>

        <div className="events-section">
          <h2>📅 Upcoming Events</h2>
          
          {!company.events || company.events.length === 0 ? (
            <p className="no-events">No upcoming events</p>
          ) : (
            <div className="events-list">
              {company.events.map((event, idx) => (
                <div 
                  key={idx} 
                  className={`event-card ${selectedEvent === idx ? 'selected' : ''}`}
                  onClick={() => setSelectedEvent(selectedEvent === idx ? null : idx)}
                >
                  <div className="event-header">
                    <h3>{event.name}</h3>
                    <span className="event-date">📅 {event.date}</span>
                  </div>
                  
                  <p className="event-description">{event.description}</p>
                  
                  <div className="event-details">
                    <span className="time">🕐 {event.time}</span>
                    <span className="location">📍 {event.location}</span>
                  </div>

                  {event.price && (
                    <p className="event-price">💰 £{event.price}</p>
                  )}

                  {selectedEvent === idx && (
                    <div className="event-full-info">
                      <p><strong>Details:</strong> {event.details || 'No additional details'}</p>
                      <p><strong>Capacity:</strong> {event.capacity || 'Unlimited'}</p>
                      {event.link && (
                        <a href={event.link} target="_blank" rel="noopener noreferrer" className="event-link">
                          Learn More →
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CompanyDetailsPage;