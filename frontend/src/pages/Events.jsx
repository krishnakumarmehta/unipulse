import { useEffect, useState } from 'react';
import api from '../services/api.js';
import EventCard from '../components/EventCard.jsx';

const CATEGORIES = ['All', 'Workshop', 'Technology', 'Cultural', 'Sports', 'Seminar', 'Competition', 'Other'];

function Events() {
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [type, setType] = useState('upcoming');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        let active = true;
        async function loadEvents() {
            setLoading(true);
            try {
                const result = await api.get('/events', {
                    params: { search, category, type }
                });
                if (active) {
                    setEvents(result.data);
                    setMessage('');
                }
            } catch (err) {
                if (active) setMessage('Could not load events. Please check that the backend is running.');
            }
            if (active) setLoading(false);
        }
        loadEvents();
        return () => { active = false; };
    }, [search, category, type]);

    return (
        <main className="page-wrap">
            <div className="container">
                <div className="page-heading row align-items-end g-3">
                    <div className="col-lg-8">
                        <span className="eyebrow">DISCOVER UNIPULSE</span>
                        <h1>Find your <em>next campus moment.</em></h1>
                        <p>Browse verified college workshops, tech hackathons, cultural nights, and sports tournaments.</p>
                    </div>
                    <div className="col-lg-4 text-lg-end">
                        <span className="tiny-note">
                            <i className="bi bi-broadcast"></i> Live seat tracking enabled
                        </span>
                    </div>
                </div>

                <div className="filter-panel row g-2 align-items-center">
                    <div className="col-md-7">
                        <div className="search-box">
                            <i className="bi bi-search"></i>
                            <input
                                className="form-control"
                                placeholder="Search by title, venue, category, or YYYY-MM-DD..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-5">
                        <div className="d-flex gap-2 justify-content-md-end flex-wrap">
                            <button
                                className={`btn filter-btn ${type === 'upcoming' ? 'active' : ''}`}
                                onClick={() => setType('upcoming')}
                            >
                                Upcoming
                            </button>
                            <button
                                className={`btn filter-btn ${type === 'past' ? 'active' : ''}`}
                                onClick={() => setType('past')}
                            >
                                Past
                            </button>
                            <button
                                className={`btn filter-btn ${type === 'all' ? 'active' : ''}`}
                                onClick={() => setType('all')}
                            >
                                All
                            </button>
                        </div>
                    </div>
                </div>

                <div className="category-strip">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            type="button"
                            className={`category-chip ${category === cat ? 'active' : ''}`}
                            onClick={() => setCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {message && <div className="alert alert-danger">{message}</div>}

                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="section-title mb-0">
                        {type === 'past' ? 'Past events' : type === 'all' ? 'All events' : 'Coming up'}
                        {category !== 'All' ? ` · ${category}` : ''}
                    </h5>
                    <span className="muted small">{loading ? 'Loading...' : `${events.length} events found`}</span>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <div className="spinner-border text-success" role="status"></div>
                        <p className="mt-3 mb-0">Loading campus events...</p>
                    </div>
                ) : (
                    <>
                        <div className="row g-4">
                            {events.map(event => (
                                <div className="col-lg-4 col-md-6" key={event._id}>
                                    <EventCard event={event} />
                                </div>
                            ))}
                        </div>
                        {!events.length && !message && (
                            <div className="empty-state">
                                <i className="bi bi-calendar2-x"></i>
                                <h4>No matching events found.</h4>
                                <p>Try clearing your search or switching category filters.</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
export default Events;
