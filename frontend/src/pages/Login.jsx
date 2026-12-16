import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';

function Login({ setUser }) {
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    function change(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function loginWith(credentials) {
        setMessage('');
        setLoading(true);
        try {
            const result = await api.post('/login', credentials);
            localStorage.setItem('token', result.data.token);
            localStorage.setItem('user', JSON.stringify(result.data.user));
            setUser(result.data.user);
            navigate('/dashboard');
        } catch (err) {
            setMessage(err.response?.data?.message || 'Unable to sign in. Please try again.');
        }
        setLoading(false);
    }

    function submit(e) {
        e.preventDefault();
        loginWith(form);
    }

    function quickDemo(email, password) {
        const creds = { email, password };
        setForm(creds);
        loginWith(creds);
    }

    return (
        <main className="landing-wrap">
            <div className="container">
                <div className="row g-4 g-lg-5 align-items-center justify-content-between">
                    <div className="col-lg-6">
                        <div className="landing-showcase-card">
                            <span className="landing-badge">
                                <i className="bi bi-activity"></i> UNIPULSE CAMPUS HUB
                            </span>
                            <h1 className="landing-title">
                                Campus life, <em>synchronized.</em>
                            </h1>
                            <p className="landing-sub">
                                Explore hackathons, cultural nights, technical workshops, and varsity tournaments — reserve your seat in seconds.
                            </p>

                            <div className="minimal-pillars">
                                <div><i className="bi bi-calendar-check"></i> Live Schedules</div>
                                <div><i className="bi bi-ticket-detailed"></i> Digital Passes</div>
                                <div><i className="bi bi-people"></i> Role Workspaces</div>
                            </div>

                            <Link to="/events" className="landing-explore">
                                Explore upcoming events <i className="bi bi-arrow-up-right"></i>
                            </Link>
                        </div>
                    </div>

                    <div className="col-lg-5">
                        <div className="login-clean-box ms-lg-auto">
                            <span className="eyebrow">PORTAL ACCESS</span>
                            <h2 className="login-clean-title">Welcome back</h2>
                            <p className="login-clean-sub">Sign in with your college credentials to continue.</p>

                            {message && <div className="alert alert-danger py-2 small">{message}</div>}

                            <form onSubmit={submit}>
                                <div className="mb-3">
                                    <label className="form-label">College email</label>
                                    <input
                                        className="form-control login-clean-input"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={change}
                                        required
                                        placeholder="name@college.edu"
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label">Password</label>
                                    <div className="input-group">
                                        <input
                                            className="form-control login-clean-input"
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={form.password}
                                            onChange={change}
                                            required
                                            placeholder="Enter your password"
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        >
                                            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                        </button>
                                    </div>
                                </div>

                                <button className="btn btn-primary-teal w-100 py-2" disabled={loading}>
                                    {loading ? 'Signing in...' : 'Sign in to UniPulse'} <i className="bi bi-arrow-right ms-2"></i>
                                </button>
                            </form>

                            <div className="auth-divider"><span>QUICK DEMO ACCESS</span></div>

                            <div className="demo-btn-grid">
                                <button
                                    type="button"
                                    className="btn login-demo-btn"
                                    onClick={() => quickDemo('admin@college.edu', 'Admin@123')}
                                    disabled={loading}
                                >
                                    <i className="bi bi-shield-lock"></i> Admin Demo
                                </button>
                                <button
                                    type="button"
                                    className="btn login-demo-btn student-demo"
                                    onClick={() => quickDemo('aarav.sharma@college.edu', 'Student@123')}
                                    disabled={loading}
                                >
                                    <i className="bi bi-mortarboard"></i> Student Demo
                                </button>
                            </div>

                            <p className="login-clean-footer text-center mb-0">
                                New to UniPulse? <Link to="/signup">Create a student account</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default Login;
