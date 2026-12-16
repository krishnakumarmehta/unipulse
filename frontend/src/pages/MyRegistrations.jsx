import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';

function MyRegistrations() {
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);

    async function load() {
        try {
            const result = await api.get('/registrations/my');
            setItems(result.data);
        } catch (err) {
            setError(true);
            setMessage('Could not load your registrations.');
        }
    }

    useEffect(() => {
        load();
    }, []);

    async function cancel(id) {
        if (!window.confirm('Are you sure you want to cancel this registration?')) return;
        try {
            const result = await api.delete(`/registrations/${id}`);
            setError(false);
            setMessage(result.data.message);
            load();
        } catch (err) {
            setError(true);
            setMessage(err.response?.data?.message || 'Could not cancel registration');
        }
    }

    return (
        <main className="page-wrap">
            <div className="container">
                <div className="page-heading">
                    <span className="eyebrow">MY DIGITAL PASSES</span>
                    <h1>Seats you&apos;ve <em>reserved.</em></h1>
                    <p>Keep track of your upcoming campus events, pass codes, and schedules.</p>
                </div>

                {message && (
                    <div className={`alert ${error ? 'alert-danger' : 'alert-info'} py-2`}>
                        {message}
                    </div>
                )}

                <div className="registration-list">
                    {items.map(item => item.event && (
                        <div className="registration-row" key={item._id}>
                            <div className="registration-date">
                                <strong>{new Date(item.event.date).toLocaleDateString('en-IN', { day: '2-digit' })}</strong>
                                <small>{new Date(item.event.date).toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</small>
                            </div>
                            <div className="flex-grow-1">
                                <div className="d-flex flex-wrap align-items-center gap-2">
                                    <span className="event-category">{item.event.category}</span>
                                    <span className="pass-code">PASS #UP-{item._id.slice(-6).toUpperCase()}</span>
                                    {item.event.status === 'cancelled' && (
                                        <span className="status-pill cancelled">Event cancelled</span>
                                    )}
                                </div>
                                <h5>
                                    <Link to={`/events/${item.event._id}`} className="text-decoration-none text-dark">
                                        {item.event.title}
                                    </Link>
                                </h5>
                                <p>
                                    <i className="bi bi-geo-alt-fill me-1"></i>
                                    {item.event.venue} · {new Date(item.event.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                </p>
                            </div>
                            <div className="d-flex gap-2">
                                <Link to={`/events/${item.event._id}`} className="btn btn-outline-secondary btn-sm">
                                    Details
                                </Link>
                                <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(item._id)}>
                                    Cancel Pass
                                </button>
                            </div>
                        </div>
                    ))}
                    {!items.length && (
                        <div className="empty-state">
                            <i className="bi bi-ticket-perforated"></i>
                            <h4>No active passes yet.</h4>
                            <p>Browse the campus event board and reserve your first seat.</p>
                            <Link to="/events" className="btn btn-primary-teal mt-2">
                                Explore Events
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
export default MyRegistrations;
