// pages/CompanyDetailsPage.js - UPDATED
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { db, auth } from '../firebase';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { arrayUnion } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import Navbar from '../components/Navbar';
import '../styles/CompanyDetailsPage.css';

function CompanyDetailsPage({ user }) {
  const { companyId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [userName, setUserName] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [updating, setUpdating] = useState(false);
  const isDashboardMode = searchParams.get('mode') === 'edit';

  useEffect(() => {
    fetchBusinessDetails();
    fetchUserName();
  }, [companyId, user]);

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

  const fetchBusinessDetails = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'businesses', companyId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() };
        setBusiness(data);
        setEditData(data);
        setIsPublic(data.isPublic !== false);
        
        if (data.userId === user.uid) {
          setIsOwner(true);
        }
      }
    } catch (err) {
      console.error('Error fetching business details:', err);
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

  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      const docRef = doc(db, 'businesses', companyId);
      await updateDoc(docRef, {
        businessName: editData.businessName,
        about: editData.about,
        logo: editData.logo,
        banner: editData.banner,
        location: editData.location,
        phone: editData.phone,
        website: editData.website,
        eventCount: editData.eventCount,
      });
      setBusiness(editData);
      setIsEditing(false);
      alert('Changes saved successfully!');
    } catch (err) {
      console.error('Error saving changes:', err);
      alert('Error saving changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePrivacy = async () => {
    setUpdating(true);
    try {
      const docRef = doc(db, 'businesses', companyId);
      await updateDoc(docRef, {
        isPublic: !isPublic,
      });
      setIsPublic(!isPublic);
      alert(`Your business is now ${isPublic ? 'private' : 'public'}!`);
    } catch (err) {
      console.error('Error updating privacy:', err);
      alert('Error updating privacy settings.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="company-details-page">
        <Navbar user={user} onLogout={handleLogout} userName={userName} />
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="company-details-page">
        <Navbar user={user} onLogout={handleLogout} userName={userName} />
        <p className="error-text">Business not found</p>
      </div>
    );
  }

  // DASHBOARD VIEW (for business owner)
  if (isDashboardMode && isOwner) {
    return (
      <div className="company-details-page">
        <Navbar user={user} onLogout={handleLogout} userName={userName} />
        
        <button className="back-btn" onClick={() => navigate('/companies')}>
          ← Back to Companies
        </button>

        <div className="details-container">
          <div className="dashboard-header">
            <h1>📊 Business Dashboard</h1>
            <p>Manage your business profile and settings</p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <div className="card-header">
                <h2>📋 Business Profile</h2>
              </div>
              <div className="card-content">
                <div className="info-item">
                  <label>Business Name:</label>
                  <p>{business.businessName}</p>
                </div>
                <div className="info-item">
                  <label>Email:</label>
                  <p>{business.email}</p>
                </div>
                <div className="info-item">
                  <label>Category:</label>
                  <p>{business.category}</p>
                </div>
                <button 
                  className="action-btn"
                  onClick={() => setIsEditing(true)}
                >
                  ✎ Edit Profile
                </button>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="card-header">
                <h2>🔐 Privacy Settings</h2>
              </div>
              <div className="card-content">
                <div className="privacy-section">
                  <div className="privacy-info">
                    <h3>Business Visibility</h3>
                    <p>
                      {isPublic 
                        ? '✅ Your business is currently PUBLIC and visible to all users' 
                        : '🔒 Your business is currently PRIVATE and hidden from the listing'}
                    </p>
                  </div>
                  <button 
                    className={`toggle-btn ${isPublic ? 'public' : 'private'}`}
                    onClick={handleTogglePrivacy}
                    disabled={updating}
                  >
                    {updating ? 'Updating...' : (isPublic ? '🔓 Make Private' : '🔓 Make Public')}
                  </button>
                </div>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="card-header">
                <h2>📊 Statistics</h2>
              </div>
              <div className="card-content">
                <div className="stat-item">
                  <span className="stat-label">Events</span>
                  <span className="stat-value">{business.eventCount || 0}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Status</span>
                  <span className={`stat-value ${isPublic ? 'public' : 'private'}`}>
                    {isPublic ? 'Public' : 'Private'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // EDIT PROFILE VIEW
  if (isEditing && isOwner) {
    return (
      <div className="company-details-page">
        <Navbar user={user} onLogout={handleLogout} userName={userName} />
        
        <button className="back-btn" onClick={() => setIsEditing(false)}>
          ← Back
        </button>

        <div className="details-container">
          <div className="edit-header">
            <h1>✎ Edit Business Profile</h1>
            <p>Update your business information and images</p>
          </div>

          <div className="edit-form">
            <div className="form-section">
              <label>Banner Image URL *</label>
              <p className="form-hint">Recommended size: 1200x300px. You can upload to imgbb.com for free</p>
              <input
                type="text"
                placeholder="https://example.com/banner.jpg"
                value={editData.banner || ''}
                onChange={(e) => setEditData({...editData, banner: e.target.value})}
                className="edit-input"
              />
              {editData.banner && (
                <div className="preview-container">
                  <img src={editData.banner} alt="Banner Preview" className="preview-image banner-preview" />
                </div>
              )}
            </div>

            <div className="form-section">
              <label>Logo Image URL *</label>
              <p className="form-hint">Recommended size: 200x200px. Square image works best</p>
              <input
                type="text"
                placeholder="https://example.com/logo.jpg"
                value={editData.logo || ''}
                onChange={(e) => setEditData({...editData, logo: e.target.value})}
                className="edit-input"
              />
              {editData.logo && (
                <div className="preview-container">
                  <img src={editData.logo} alt="Logo Preview" className="preview-image logo-preview" />
                </div>
              )}
            </div>

            <div className="form-section">
              <label>Business Name *</label>
              <input
                type="text"
                placeholder="Your Business Name"
                value={editData.businessName || ''}
                onChange={(e) => setEditData({...editData, businessName: e.target.value})}
                className="edit-input"
              />
            </div>

            <div className="form-section">
              <label>About Your Business</label>
              <textarea
                placeholder="Tell customers about your business..."
                value={editData.about || ''}
                onChange={(e) => setEditData({...editData, about: e.target.value})}
                className="edit-textarea"
              />
            </div>

            <div className="form-row">
              <div className="form-section">
                <label>Location</label>
                <input
                  type="text"
                  placeholder="City, Country"
                  value={editData.location || ''}
                  onChange={(e) => setEditData({...editData, location: e.target.value})}
                  className="edit-input"
                />
              </div>

              <div className="form-section">
                <label>Phone</label>
                <input
                  type="text"
                  placeholder="+44 20 XXXX XXXX"
                  value={editData.phone || ''}
                  onChange={(e) => setEditData({...editData, phone: e.target.value})}
                  className="edit-input"
                />
              </div>
            </div>

            <div className="form-section">
              <label>Website</label>
              <input
                type="text"
                placeholder="https://yourwebsite.com"
                value={editData.website || ''}
                onChange={(e) => setEditData({...editData, website: e.target.value})}
                className="edit-input"
              />
            </div>

            <div className="edit-buttons">
              <button onClick={handleSaveChanges} disabled={saving} className="save-btn">
                {saving ? 'Saving...' : '✓ Save Changes'}
              </button>
              <button onClick={() => {
                setIsEditing(false);
                setEditData(business);
              }} className="cancel-btn">
                ✕ Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // REGULAR VIEW (public view or owner viewing their profile)
  return (
    <div className="company-details-page">
      <Navbar user={user} onLogout={handleLogout} userName={userName} />
      
      <button className="back-btn" onClick={() => navigate('/companies')}>
        ← Back
      </button>

      <div className="details-wrapper">
        {/* Hero Section with Banner */}
        <div className="hero-banner">
          <img 
            src={business.banner || 'https://via.placeholder.com/1200x300?text=Business+Banner'} 
            alt="Business Banner" 
            className="banner-image" 
            onError={(e) => e.target.src = 'https://via.placeholder.com/1200x300?text=Business+Banner'}
          />
        </div>

        {/* Business Header */}
        <div className="business-header-container">
          <div className="business-header">
            <div className="logo-container">
              <img 
                src={business.logo || 'https://via.placeholder.com/180x180?text=' + business.businessName.substring(0, 1)} 
                alt={business.businessName} 
                className="business-logo" 
                onError={(e) => e.target.src = 'https://via.placeholder.com/180x180?text=Logo'}
              />
            </div>

            <div className="business-info">
              <div className="info-top">
                <h1>{business.businessName}</h1>
                <p className="category-tag">📂 {business.category}</p>
              </div>
              
              <p className="business-description">{business.about || 'Welcome to our business'}</p>

              <div className="business-meta">
                {business.location && (
                  <div className="meta-item">
                    <span className="meta-icon">📍</span>
                    <span>{business.location}</span>
                  </div>
                )}
                {business.phone && (
                  <div className="meta-item">
                    <span className="meta-icon">📞</span>
                    <span>{business.phone}</span>
                  </div>
                )}
                {business.website && (
                  <div className="meta-item">
                    <span className="meta-icon">🌐</span>
                    <a href={business.website} target="_blank" rel="noopener noreferrer">
                      Visit Website
                    </a>
                  </div>
                )}
              </div>

              {isOwner && (
                <div className="owner-actions">
                  <button onClick={() => navigate(`/company/${companyId}?mode=edit`)} className="dashboard-link-btn">
                    📊 Go to Dashboard
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Events Section */}
        <div className="events-container">
          <div className="events-header">
            <h2>📅 Upcoming Events & Workshops</h2>
            <p className="events-subtitle">{business.eventCount || 0} events available</p>
          </div>

          {!business.events || business.events.length === 0 ? (
            <div className="no-events-container">
              <p className="no-events">No events scheduled yet</p>
              <p className="no-events-hint">Check back soon!</p>
            </div>
          ) : (
            <div className="events-list">
              {business.events.map((event, idx) => (
                <div 
                  key={idx} 
                  className={`event-card ${selectedEvent === idx ? 'selected' : ''}`}
                  onClick={() => setSelectedEvent(selectedEvent === idx ? null : idx)}
                >
                  <div className="event-header">
                    <div className="event-title-section">
                      <h3>{event.name}</h3>
                      <p className="event-short-info">
                        <span>📅 {event.date}</span>
                        <span>🕐 {event.time}</span>
                      </p>
                    </div>
                    <div className="event-price-section">
                      {event.price ? (
                        <span className="event-price">£{event.price}</span>
                      ) : (
                        <span className="event-price free">FREE</span>
                      )}
                    </div>
                  </div>
                  
                  <p className="event-description">{event.description}</p>
                  
                  <div className="event-details">
                    <span className="detail-item">📍 {event.location}</span>
                    {event.capacity && <span className="detail-item">👥 {event.capacity} spots</span>}
                  </div>

                  {selectedEvent === idx && (
                    <div className="event-expanded">
                      <div className="event-full-details">
                        {event.details && (
                          <>
                            <h4>Details</h4>
                            <p>{event.details}</p>
                          </>
                        )}
                      </div>
                      {event.link && (
                        <a href={event.link} target="_blank" rel="noopener noreferrer" className="event-link-btn">
                          Learn More & Register →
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