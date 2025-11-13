import React, { useState } from 'react';
import { auth, db } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { collection, addDoc } from 'firebase/firestore';
import '../styles/LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('Workshops');
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const businessCategories = [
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

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (userType === 'user' && (!firstName.trim() || !lastName.trim())) {
          setError('Please enter your first and last name');
          setLoading(false);
          return;
        }

        if (userType === 'business' && !businessName.trim()) {
          setError('Please enter your business name');
          setLoading(false);
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        if (userType === 'user') {
          await addDoc(collection(db, 'users'), {
            userId: userCredential.user.uid,
            email: email,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            userType: 'user',
            createdAt: new Date(),
          });
        } else {
          // Business signup with default images
          await addDoc(collection(db, 'businesses'), {
            userId: userCredential.user.uid,
            email: email,
            businessName: businessName.trim(),
            category: businessCategory,
            userType: 'business',
            banner: 'https://www.fujifilm.com/fbhk/-/media/fbhk/5,-d-,-company/company/welcome-pack/banner1a.jpg?h=440&w=1200&la=en&hash=F05537C209EF61B1073EB57F776A1A2B',
            logo: 'https://static.vecteezy.com/system/resources/thumbnails/060/467/692/small_2x/default-user-avatar-minimalist-black-silhouette-profile-picture-generic-person-vector.jpg',
            isPublic: true,
            eventCount: 0,
            createdAt: new Date(),
          });
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSignUp = () => {
    setIsSignUp(!isSignUp);
    setUserType('user');
    setError('');
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>CircleSync</h1>
        <h2>{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        {isSignUp && (
          <div className="user-type-selector">
            <button
              type="button"
              className={`type-btn ${userType === 'user' ? 'active' : ''}`}
              onClick={() => setUserType('user')}
            >
              👤 Individual
            </button>
            <button
              type="button"
              className={`type-btn ${userType === 'business' ? 'active' : ''}`}
              onClick={() => setUserType('business')}
            >
              🏢 Business
            </button>
          </div>
        )}
        
        <form onSubmit={handleAuth}>
          {isSignUp && userType === 'user' && (
            <>
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </>
          )}

          {isSignUp && userType === 'business' && (
            <>
              <input
                type="text"
                placeholder="Business Name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
              <select
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                className="category-select"
              >
                {businessCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p className="toggle-text">
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            className="toggle-btn"
            onClick={handleToggleSignUp}
          >
            {isSignUp ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;