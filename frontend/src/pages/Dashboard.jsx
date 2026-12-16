import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';

function Dashboard({ user }) {
    const [stats, setStats] = useState({});
    const [events, setEvents] = useState([]);
    const [myRegs, setMyRegs] = useState([]);
    const student = user.role === 'student';

    useEffect(() => {
        api.get('/dashboard').then(res => setStats(res.data)).catch(() => {});
        if (student) {
            api.get('/registrations/my').then(res => setMyRegs(res.data.slice(0, 4))).catch(() => {});
        } else {
            api.get('/manage/events').then(res => setEvents(res.data.slice(0, 5))).catch(() => {});
        }
    }, [student]);

    const statCards = student
        ? [
            { label: 'My registrations', value: stats.registrations ?? 0, icon: 'bi-ticket-perforated-fill' },
            { label: 'Upcoming for me', value: stats.upcoming ?? 0, icon: 'bi-calendar-check-fill' },
            { label: 'Active campus events', value: stats.activeCampusEvents ?? 'Live', icon: 'bi-compass-fill' }
        ]
        : [
            { label: 'Total events', value: stats.totalEvents ?? 0, icon: 'bi-calendar2-week-fill' },
            { label: 'Active events', value: stats.activeEvents ?? 0, icon: 'bi-lightning-charge-fill' },
            { label: 'Total registrations', value: stats.registrations ?? 0, icon: 'bi-people-fill' }
        ];

    return (
        <main className="page-wrap">
            <div className="container">
                <div className="dashboard-hero">
                    <div>
                        <span className="eyebrow">UNIPULSE WORKSPACE</span>
                        <h1>Hello, {user.name.split(' ')[0]}<span>.</span></h1>
                        <p>
                            {student
                                ? 'Track your upcoming campus passes and discover workshops, competitions, and fests happening next.'
                                : `Signed in as ${user.role}. Monitor registrations, update schedules, and manage campus events.`}
                        </p>
                    </div>
                    <div className="hero-stamp">
                        <i className="bi bi-activity"></i>
                        <span>Campus<br />Live</span>
                    </div>
                </div>

                <div className="row g-3 stats-row">
                    {statCards.map((item, i) => (
                        <div className="col-md-4" key={i}>
                            <div className="stat-card">
                                <div>
                                    <small>{item.label}</small>
                                    <h2>{item.value}</h2>
                                </div>
                                <i className={`bi ${item.icon}`}></i>
                            </div>
                        </div>
                    ))}
                </div>

                {student ? (
                    <>
                        <div className="dashboard-feature mb-5">
                            <div>
                                <span className="eyebrow">EXPLORE CAMPUS</span>
                                <h2>Find something <em>worth showing up for.</em></h2>
                                <p>Filter events by category, check live seat availability, and save your pass before the deadline closes.</p>
                                <div className="d-flex flex-wrap gap-2 mt-3">
                                    <Link to="/events" className="btn btn-primary-teal">
                                        Explore Events <i className="bi bi-arrow-up-right ms-2"></i>
                                    </Link>
                                    <Link to="/my-registrations" className="btn btn-outline-secondary">
                                        View My Passes
                                    </Link>
                                </div>
                            </div>
                            <div className="feature-art">
                                <i className="bi bi-calendar2-heart-fill"></i>
                                <span>Learn. Compete.<br />Connect.</span>
                            </div>
                        </div>

                        {myRegs.length > 0 && (
                            <>
                                <h5 className="section-title mb-3">Your recent registrations</h5>
                                <div className="table-responsive simple-table">
                                    <table className="table align-middle mb-0">
                                        <thead>
                                            <tr>
                                                <th>Event</th>
                                                <th>Category</th>
                                                <th>Date</th>
                                                <th>Venue</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {myRegs.map(reg => reg.event && (
                                                <tr key={reg._id}>
                                                    <td className="fw-semibold">
                                                        <Link to={`/events/${reg.event._id}`} className="text-decoration-none text-dark">
                                                            {reg.event.title}
                                                        </Link>
                                                    </td>
                                                    <td><span className="status-pill">{reg.event.category}</span></td>
                                                    <td>{new Date(reg.event.date).toLocaleDateString('en-IN')}</td>
                                                    <td>{reg.event.venue}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <>
                        <div className="manage-callout">
                            <div>
                                <span className="eyebrow">ORGANIZER CONSOLE</span>
                                <h3>Keep the campus calendar moving.</h3>
                                <p>Publish new events, edit capacity or venues, and export attendee lists anytime.</p>
                            </div>
                            <Link to="/manage-events" className="btn btn-primary-teal">
                                Open Manage Events <i className="bi bi-arrow-right ms-2"></i>
                            </Link>
                        </div>

                        <h5 className="section-title mt-5 mb-3">Recently managed events</h5>
                        <div className="table-responsive simple-table">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>Event</th>
                                        <th>Category</th>
                                        <th>Date</th>
                                        <th>Registrations</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.map(event => (
                                        <tr key={event._id}>
                                            <td className="fw-semibold">{event.title}</td>
                                            <td>{event.category}</td>
                                            <td>{new Date(event.date).toLocaleDateString('en-IN')}</td>
                                            <td>{event.registered}/{event.capacity}</td>
                                            <td><span className={`status-pill ${event.status}`}>{event.status}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {!events.length && <p className="muted p-3 mb-0">No events created yet.</p>}
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
export default Dashboard;
