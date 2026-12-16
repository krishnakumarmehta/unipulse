import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api.js';

function EventDetails({ user }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);
    const [copied, setCopied] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api.get(`/events/${id}`)
            .then(result => setEvent(result.data))
            .catch(() => {
                setError(true);
                setMessage('Event not found.');
            });
    }, [id]);

    async function register() {
        if (!user) return navigate('/login');
        if (user.role !== 'student') {
            setError(true);
            setMessage('Only student accounts can register for events.');
            return;
        }
        setSubmitting(true);
        try {
            const result = await api.post(`/events/${id}/register`);
            setError(false);
            setMessage(result.data.message);
            const updated = await api.get(`/events/${id}`);
            setEvent(updated.data);
        } catch (err) {
            setError(true);
            setMessage(err.response?.data?.message || 'Registration failed');
        }
        setSubmitting(false);
    }

    function copyLink() {
        navigator.clipboard?.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    }

    if (!event) {
        return (
            <main className="page-wrap">
                <div className="container">
                    {message ? <div className="alert alert-danger">{message}</div> : 'Loading event details...'}
                </div>
            </main>
        );
    }

    const date = new Date(event.date);
    const deadline = new Date(event.deadline);
    const fillPct = event.capacity > 0 ? Math.min((event.registered / event.capacity) * 100, 100) : 0;
    const isClosed = event.status !== 'active' || date <= new Date() || deadline <= new Date();

    return (
        <main className="page-wrap">
            <div className="container">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <Link to="/events" className="back-link">
                        <i className="bi bi-arrow-left"></i> Back to events
                    </Link>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={copyLink}>
                        <i className={`bi ${copied ? 'bi-check2' : 'bi-share'} me-1`}></i>
                        {copied ? 'Link copied' : 'Share event'}
                    </button>
                </div>

                <div className="detail-shell">
                    <div
                        className={`detail-banner ${event.image ? 'has-image' : ''}`}
                        style={
                            event.image
                                ? {
                                      backgroundImage: `linear-gradient(125deg, rgba(15, 23, 42, 0.88) 0%, rgba(19, 78, 74, 0.84) 55%, rgba(15, 118, 110, 0.86) 100%), url(${event.image})`
                                  }
                                : undefined
                        }
                    >
                        <span className="eyebrow">{event.category}</span>
                        <div className="detail-date">
                            {date.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </div>
                        <h1>{event.title}</h1>
                        <p>{event.description}</p>
                    </div>

                    <div className="row g-4 p-4 p-lg-5">
                        <div className="col-lg-7">
                            <h5 className="section-title">Event Logistics</h5>
                            <div className="detail-info">
                                <div>
                                    <i className="bi bi-geo-alt-fill"></i>
                                    <span><small>VENUE</small>{event.venue}</span>
                                </div>
                                <div>
                                    <i className="bi bi-calendar-event-fill"></i>
                                    <span><small>DATE &amp; TIME</small>{date.toLocaleString('en-IN')}</span>
                                </div>
                                <div>
                                    <i className="bi bi-person-badge-fill"></i>
                                    <span><small>ORGANIZED BY</small>{event.organizer?.name || 'Campus Team'}</span>
                                </div>
                                <div>
                                    <i className="bi bi-hourglass-split"></i>
                                    <span><small>REGISTRATION DEADLINE</small>{deadline.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="registration-box">
                                <span className="eyebrow">SEAT AVAILABILITY</span>
                                <div className="seat-number">{event.availableSeats}</div>
                                <p className="mb-2">seats remaining out of {event.capacity} total spots</p>
                                <div className="progress seat-progress mb-3">
                                    <div className="progress-bar" style={{ width: `${fillPct}%` }}></div>
                                </div>

                                {message && (
                                    <div className={`alert ${error ? 'alert-danger' : 'alert-success'} py-2 small`}>
                                        {message}
                                    </div>
                                )}

                                {event.isRegistered ? (
                                    <div className="d-grid gap-2">
                                        <div className="alert alert-success py-2 mb-1 small fw-semibold">
                                            <i className="bi bi-check-circle-fill me-2"></i>
                                            You are registered for this event!
                                        </div>
                                        <Link to="/my-registrations" className="btn btn-outline-secondary">
                                            View in My Passes
                                        </Link>
                                    </div>
                                ) : (
                                    <button
                                        className="btn btn-primary-teal w-100"
                                        onClick={register}
                                        disabled={submitting || event.availableSeats <= 0 || isClosed}
                                    >
                                        {event.status !== 'active'
                                            ? 'Event cancelled'
                                            : isClosed
                                                ? 'Registration closed'
                                                : event.availableSeats <= 0
                                                    ? 'Event is full'
                                                    : submitting
                                                        ? 'Reserving seat...'
                                                        : 'Reserve my seat'}
                                    </button>
                                )}

                                {!user && (
                                    <small className="d-block text-center mt-2">
                                        Sign in as a student to reserve your pass.
                                    </small>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
export default EventDetails;
