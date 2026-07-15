import React, { useState, useContext, useEffect, useRef } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import './Login.css';

export default function LoginPage() {
    const { login } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const [isRegistering, setIsRegistering] = useState(false);

    // Login form state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Register form state
    const [regFirstName, setRegFirstName] = useState('');
    const [regLastName, setRegLastName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPhone, setRegPhone] = useState('');
    const [regAadhaar, setRegAadhaar] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regConfirmPassword, setRegConfirmPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const loginButtonRef = useRef(null);

    const handleMouseMove = (e) => {
        if (!loginButtonRef.current) return;
        const rect = loginButtonRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        loginButtonRef.current.style.setProperty('--mouse-x', `${x}px`);
        loginButtonRef.current.style.setProperty('--mouse-y', `${y}px`);
    };

    useEffect(() => {
        if (isRegistering) {
            setError('');
            setSuccessMessage('');
        }
    }, [isRegistering]);

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!email || !password) {
            setError('Please provide both email and password.');
            setLoading(false);
            return;
        }

        try {
            await login(email, password);
            setLoading(false);
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.');
            setLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');

        if (!regFirstName || !regLastName || !regEmail || !regPhone || !regAadhaar || !regPassword || !regConfirmPassword) {
            setError('All fields are required.');
            setLoading(false);
            return;
        }

        if (regPassword !== regConfirmPassword) {
            setError('Passwords do not match.');
            setLoading(false);
            return;
        }

        try {
            const response = await apiFetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    firstName: regFirstName,
                    lastName: regLastName,
                    email: regEmail,
                    phone: regPhone,
                    aadhaar: regAadhaar,
                    password: regPassword
                })
            });

            if (response.success) {
                setSuccessMessage('Registration successful! Please login with your new account.');
                setTimeout(() => {
                    setIsRegistering(false);
                    setEmail(regEmail);
                    setPassword('');
                    // Reset registration fields
                    setRegFirstName('');
                    setRegLastName('');
                    setRegEmail('');
                    setRegPhone('');
                    setRegAadhaar('');
                    setRegPassword('');
                    setRegConfirmPassword('');
                    setSuccessMessage('');
                }, 3000);
            } else {
                setError(response.message || 'Registration failed.');
            }
        } catch (err) {
            setError('Server connection failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`login-page-wrapper ${theme === 'light' ? 'light-theme' : ''}`}>
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
                {theme === 'dark' ? '🌙' : '☀️'}
            </button>

            {/* Left showcase panel */}
            <div className="login-showcase-panel">
                <div className="showcase-overlay"></div>
                <div className="showcase-content">
                    <div className="showcase-hashtags">
                        <span>#Efficient</span>
                        <span className="accent">#Secure</span>
                        <span>#Scalable</span>
                    </div>
                </div>
                <p className="showcase-tagline">
                    Simplifying HR operations with a <span className="accent">modern</span>, secure, and
                    efficient management platform
                </p>
            </div>

            {/* Right form panel */}
            <div className="login-form-panel">
                <div className="login-card">
                    <div className="login-header">
                        <div className="login-logo-container">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                            </svg>
                        </div>
                        <h1 className="login-title">{isRegistering ? 'Create Account' : 'Welcome Back'}</h1>
                        <p className="login-subtitle">
                            {isRegistering
                                ? 'Join our team management platform'
                                : 'Login to manage your team effortlessly'}
                        </p>
                    </div>

                    {error && <div className="error-message">{error}</div>}
                    {successMessage && <div className="success-message">{successMessage}</div>}

                    {isRegistering ? (
                        <form onSubmit={handleRegisterSubmit}>
                            <div className="form-group">
                                <label className="form-label">First Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={regFirstName}
                                    onChange={(e) => setRegFirstName(e.target.value)}
                                    placeholder="Your first name"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Last Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={regLastName}
                                    onChange={(e) => setRegLastName(e.target.value)}
                                    placeholder="Your last name"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    value={regEmail}
                                    onChange={(e) => setRegEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone Number</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={regPhone}
                                    onChange={(e) => setRegPhone(e.target.value)}
                                    placeholder="Your phone number"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Aadhaar Number</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={regAadhaar}
                                    onChange={(e) => setRegAadhaar(e.target.value)}
                                    placeholder="12-digit Aadhaar"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Create Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={regPassword}
                                    onChange={(e) => setRegPassword(e.target.value)}
                                    placeholder="Choose a strong password"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Confirm Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={regConfirmPassword}
                                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                                    placeholder="Repeat your password"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <button
                                type="submit"
                                className="login-button water-effect"
                                disabled={loading}
                                ref={loginButtonRef}
                                onMouseMove={handleMouseMove}
                            >
                                {loading ? 'Creating account...' : 'Create Account'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleLoginSubmit}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="email">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    className="form-input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="password">Password</label>
                                <input
                                    type="password"
                                    id="password"
                                    className="form-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    disabled={loading}
                                />
                            </div>

                            <button
                                type="submit"
                                className="login-button water-effect"
                                disabled={loading}
                                ref={loginButtonRef}
                                onMouseMove={handleMouseMove}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>
                    )}

                    <div className="footer-text">
                        {isRegistering ? 'Already have an account?' : 'New to HR Manager?'}
                        <br />
                        <button
                            className="footer-link"
                            onClick={() => setIsRegistering(!isRegistering)}
                            disabled={loading}
                        >
                            {isRegistering ? 'Back to Login' : 'Create an account'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
