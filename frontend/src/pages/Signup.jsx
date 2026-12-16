import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';

function Signup() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    function change(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function submit(e) {
        e.preventDefault();
        setMessage('');
        setLoading(true);
        try {
            const result = await api.post('/signup', form);
            setMessage(`${result.data.message}. Redirecting to sign in...`);
            setError(false);
            setTimeout(() => navigate('/login'), 1200);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Signup failed');
            setError(true);
        }
        setLoading(false);
    }

    return (
        <main className="landing-wrap">
            <div className="container">
                <div className="row g-4 g-lg-5 align-items-center justify-content-between">
                    <div className="col-lg-6">
                        <div className="landing-showcase-card">
                            <span className="landing-badge">
                                <i className="bi bi-stars"></i> STUDENT ONBOARDING
                            </span>
                            <h1 className="landing-title">
                                One pass for <em>every fest.</em>
                            </h1>
                            <p className="landing-sub">
                                Create your student profile to register for workshops, track deadlines, and manage your campus event passes in one place.
                            </p>

                            <div className="minimal-pillars">
                                <div><i className="bi bi-lightning-charge"></i> 1-Click RSVP</div>
                                <div><i className="bi bi-bell"></i> Deadline Alerts</div>
                                <div><i className="bi bi-qr-code"></i> Instant Pass ID</div>
                            </div>

                            <Link to="/events" className="landing-explore">
                                Browse public event board <i className="bi bi-arrow-up-right"></i>
                            </Link>
                        </div>
                    </div>

                    <div className="col-lg-5">
                        <div className="login-clean-box ms-lg-auto">
                            <span className="eyebrow">STUDENT SIGNUP</span>
                            <h2 className="login-clean-title">Create account</h2>
                            <p className="login-clean-sub">Join UniPulse using your college email address.</p>

                            {message && (
                                <div className={`alert ${error ? 'alert-danger' : 'alert-success'} py-2 small`}>
                                    {message}
                                </div>
                            )}

                            <form onSubmit={submit}>
                                <div className="mb-3">
                                    <label className="form-label">Full name</label>
                                    <input
                                        className="form-control login-clean-input"
                                        name="name"
                                        value={form.name}
                                        onChange={change}
                                        required
                                        placeholder="e.g. Krishna Mehta"
                                    />
                                </div>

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
                                            minLength="6"
                                            name="password"
                                            value={form.password}
                                            onChange={change}
                                            required
                                            placeholder="At least 6 characters"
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
                                    {loading ? 'Creating account...' : 'Create student account'} <i className="bi bi-arrow-right ms-2"></i>
                                </button>
                            </form>

                            <p className="login-clean-footer text-center mb-0">
                                Already registered? <Link to="/login">Sign in</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default Signup;
