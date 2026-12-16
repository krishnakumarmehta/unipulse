import { useEffect, useRef, useState } from 'react';
import api from '../services/api.js';

const IMAGE_PRESETS = [
    { label: 'Hackathon / Coding', url: '/images/events/hackathon.jpg' },
    { label: 'UI/UX Workshop', url: '/images/events/ui-ux-workshop.jpg' },
    { label: 'Web Development', url: '/images/events/web-dev.svg' },
    { label: 'AI & Research Seminar', url: '/images/events/ai-healthcare.svg' },
    { label: 'Cloud & Docker', url: '/images/events/cloud-docker.svg' },
    { label: 'Acoustic & Cultural Night', url: '/images/events/acoustic-night.svg' },
    { label: 'Classical & Folk Dance', url: '/images/events/dance-fest.jpg' },
    { label: 'Futsal / Sports', url: '/images/events/futsal.svg' },
    { label: 'Robotics Challenge', url: '/images/events/roborace.svg' },
    { label: 'Photography Walk', url: '/images/events/photography-walk.svg' }
];

const emptyForm = {
    title: '',
    description: '',
    category: 'Workshop',
    venue: '',
    date: '',
    deadline: '',
    capacity: 50,
    image: ''
};

function ManageEvents() {
    const [events, setEvents] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);
    const [attendees, setAttendees] = useState([]);
    const [attendeeEvent, setAttendeeEvent] = useState(null);
    const [studentSearch, setStudentSearch] = useState('');
    const [eventSearch, setEventSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const carouselRef = useRef(null);
    const formRef = useRef(null);

    async function viewAttendees(event) {
        try {
            const result = await api.get(`/events/${event._id}/registrations`);
            setAttendees(result.data);
            setAttendeeEvent(event);
            setStudentSearch('');
        } catch (err) {
            showMessage(err.response?.data?.message || 'Could not load attendees', true);
        }
    }

    async function load() {
        try {
            const result = await api.get('/manage/events');
            setEvents(result.data);
            if (result.data.length && !attendeeEvent) {
                viewAttendees(result.data[0]);
            }
        } catch (err) {
            showMessage('Could not load events', true);
        }
    }

    useEffect(() => {
        load();
    }, []);

    function showMessage(text, isError = false) {
        setMessage(text);
        setError(isError);
    }

    function change(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function dateValue(value) {
        if (!value) return '';
        const date = new Date(value);
        const pad = number => String(number).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }

    function edit(event) {
        setEditId(event._id);
        setForm({
            title: event.title,
            description: event.description,
            category: event.category,
            venue: event.venue,
            date: dateValue(event.date),
            deadline: dateValue(event.deadline),
            capacity: event.capacity,
            image: event.image || ''
        });
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    async function submit(e) {
        e.preventDefault();
        showMessage('');
        try {
            if (editId) {
                await api.put(`/events/${editId}`, form);
                showMessage('Event updated successfully');
            } else {
                await api.post('/events', form);
                showMessage('Event published successfully');
            }
            setForm(emptyForm);
            setEditId('');
            load();
        } catch (err) {
            showMessage(err.response?.data?.message || 'Could not save event', true);
        }
    }

    async function cancelEvent(id) {
        if (!window.confirm('Cancel this event? Students will no longer be able to register.')) return;
        try {
            const result = await api.patch(`/events/${id}/cancel`);
            showMessage(result.data.message);
            load();
        } catch (err) {
            showMessage(err.response?.data?.message || 'Could not cancel event', true);
        }
    }

    function exportAttendeesCsv() {
        if (!attendeeEvent || !filteredAttendees.length) return;
        const rows = [
            ['Student Name', 'Email', 'Registered On'],
            ...filteredAttendees.map(item => [
                `"${(item.student?.name || '').replace(/"/g, '""')}"`,
                `"${(item.student?.email || '').replace(/"/g, '""')}"`,
                `"${new Date(item.createdAt).toLocaleDateString('en-IN')}"`
            ])
        ];
        const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${attendeeEvent.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-attendees.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }

    function scrollCarousel(direction) {
        if (!carouselRef.current) return;
        carouselRef.current.scrollBy({ left: direction * 340, behavior: 'smooth' });
    }

    const activeCount = events.filter(ev => ev.status === 'active').length;
    const cancelledCount = events.filter(ev => ev.status === 'cancelled').length;
    const totalRegistered = events.reduce((sum, ev) => sum + (ev.registered || 0), 0);

    const visibleEvents = events.filter(ev => {
        const matchesStatus = statusFilter === 'all' || ev.status === statusFilter;
        const query = eventSearch.toLowerCase();
        const matchesSearch = !query || `${ev.title} ${ev.category} ${ev.venue}`.toLowerCase().includes(query);
        return matchesStatus && matchesSearch;
    });

    const filteredAttendees = attendees.filter(item =>
        `${item.student?.name} ${item.student?.email}`.toLowerCase().includes(studentSearch.toLowerCase())
    );

    return (
        <main className="page-wrap">
            <div className="container">
                <div className="page-heading row g-3 align-items-end mb-4">
                    <div className="col-lg-7">
                        <span className="eyebrow">ORGANIZER STUDIO</span>
                        <h1>Manage <em>campus events.</em></h1>
                        <p>Publish new sessions, update event logistics, and export live attendee rosters.</p>
                    </div>
                    <div className="col-lg-5">
                        <div className="manage-summary-pills">
                            <div><strong>{activeCount}</strong><span>Active</span></div>
                            <div><strong>{cancelledCount}</strong><span>Cancelled</span></div>
                            <div><strong>{totalRegistered}</strong><span>Registrations</span></div>
                        </div>
                    </div>
                </div>

                {message && <div className={`alert ${error ? 'alert-danger' : 'alert-success'}`}>{message}</div>}

                <section className="managed-events mb-4">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div className="d-flex align-items-center gap-3 flex-wrap">
                            <div>
                                <h5 className="section-title mb-0">Event board</h5>
                                <span className="muted small">{visibleEvents.length} of {events.length} events</span>
                            </div>
                            <div className="d-flex gap-1">
                                {['all', 'active', 'cancelled'].map(status => (
                                    <button
                                        key={status}
                                        type="button"
                                        className={`btn btn-sm filter-btn text-capitalize ${statusFilter === status ? 'active' : ''}`}
                                        onClick={() => setStatusFilter(status)}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-wrap">
                            <div className="search-box manage-search">
                                <i className="bi bi-search"></i>
                                <input
                                    className="form-control form-control-sm"
                                    placeholder="Search events..."
                                    value={eventSearch}
                                    onChange={e => setEventSearch(e.target.value)}
                                />
                            </div>
                            <div className="d-flex gap-1">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary carousel-nav-btn"
                                    onClick={() => scrollCarousel(-1)}
                                    aria-label="Scroll events left"
                                >
                                    <i className="bi bi-chevron-left"></i>
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary carousel-nav-btn"
                                    onClick={() => scrollCarousel(1)}
                                    aria-label="Scroll events right"
                                >
                                    <i className="bi bi-chevron-right"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    {visibleEvents.length ? (
                        <div className="managed-carousel" ref={carouselRef}>
                            {visibleEvents.map(event => {
                                const fillPct = Math.min(((event.registered || 0) / event.capacity) * 100, 100);
                                const isViewing = attendeeEvent?._id === event._id;
                                return (
                                    <div className={`managed-carousel-card ${isViewing ? 'is-selected' : ''}`} key={event._id}>
                                        <div className="managed-carousel-top">
                                            {event.image ? (
                                                <img className="managed-carousel-img" src={event.image} alt={event.title} />
                                            ) : (
                                                <div className="managed-carousel-placeholder"></div>
                                            )}
                                            <span className="event-category">{event.category}</span>
                                            <span className={`status-pill ${event.status}`}>{event.status}</span>
                                        </div>

                                        <div className="managed-carousel-body">
                                            <h6 title={event.title}>{event.title}</h6>
                                            <p className="managed-carousel-meta">
                                                <i className="bi bi-calendar3 me-1"></i>
                                                {new Date(event.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            <p className="managed-carousel-meta text-truncate" title={event.venue}>
                                                <i className="bi bi-geo-alt me-1"></i>
                                                {event.venue}
                                            </p>

                                            <div className="progress seat-progress mt-2">
                                                <div className="progress-bar" style={{ width: `${fillPct}%` }}></div>
                                            </div>
                                            <div className="managed-carousel-seats">
                                                <span><strong>{event.registered}</strong>/{event.capacity}</span>
                                                <span>{event.availableSeats} left</span>
                                            </div>

                                            <div className="d-flex gap-1 mt-2 flex-wrap">
                                                <button
                                                    className={`btn btn-sm flex-grow-1 ${isViewing ? 'btn-primary-teal' : 'btn-outline-secondary'}`}
                                                    onClick={() => viewAttendees(event)}
                                                >
                                                    <i className="bi bi-people me-1"></i>Attendees
                                                </button>
                                                {event.status === 'active' && (
                                                    <>
                                                        <button className="btn btn-sm btn-outline-secondary" onClick={() => edit(event)} title="Edit event">
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="btn btn-sm btn-outline-danger" onClick={() => cancelEvent(event._id)} title="Cancel event">
                                                            <i className="bi bi-x-lg"></i>
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="empty-state py-4">
                            <i className="bi bi-calendar-plus"></i>
                            <h5>No matching events.</h5>
                            <p className="mb-0">{events.length ? 'Try another filter or search.' : 'Create your first event below.'}</p>
                        </div>
                    )}
                </section>

                <div className="row g-4 align-items-stretch">
                    <div className="col-lg-5 manage-form-anchor" ref={formRef}>
                        <div className={`form-panel h-100 ${editId ? 'is-editing' : ''}`}>
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <span className="eyebrow mb-1">{editId ? 'EDIT EVENT' : 'NEW ON THE CALENDAR'}</span>
                                    <h4 className="mb-0">{editId ? 'Update event' : 'Create an event'}</h4>
                                </div>
                                {editId && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => { setEditId(''); setForm(emptyForm); }}
                                    >
                                        Cancel edit
                                    </button>
                                )}
                            </div>

                            <form onSubmit={submit}>
                                <div className="row g-3 mb-3">
                                    <div className="col-sm-7">
                                        <label className="form-label">Event title</label>
                                        <input
                                            className="form-control"
                                            name="title"
                                            value={form.title}
                                            onChange={change}
                                            required
                                            placeholder="e.g. Cloud Native Bootcamp"
                                        />
                                    </div>
                                    <div className="col-sm-5">
                                        <label className="form-label">Category</label>
                                        <select className="form-select" name="category" value={form.category} onChange={change}>
                                            <option>Workshop</option>
                                            <option>Technology</option>
                                            <option>Cultural</option>
                                            <option>Sports</option>
                                            <option>Seminar</option>
                                            <option>Competition</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        name="description"
                                        value={form.description}
                                        onChange={change}
                                        required
                                        placeholder="What should students know before registering?"
                                    />
                                </div>

                                <div className="row g-3 mb-3">
                                    <div className="col-sm-8">
                                        <label className="form-label">Venue</label>
                                        <input
                                            className="form-control"
                                            name="venue"
                                            value={form.venue}
                                            onChange={change}
                                            required
                                            placeholder="Auditorium / Lab / Ground"
                                        />
                                    </div>
                                    <div className="col-sm-4">
                                        <label className="form-label">Capacity</label>
                                        <input
                                            className="form-control"
                                            type="number"
                                            min="1"
                                            name="capacity"
                                            value={form.capacity}
                                            onChange={change}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="row g-3 mb-3">
                                    <div className="col-sm-6">
                                        <label className="form-label">Event date</label>
                                        <input
                                            className="form-control"
                                            type="datetime-local"
                                            name="date"
                                            value={form.date}
                                            onChange={change}
                                            required
                                        />
                                    </div>
                                    <div className="col-sm-6">
                                        <label className="form-label">Registration deadline</label>
                                        <input
                                            className="form-control"
                                            type="datetime-local"
                                            name="deadline"
                                            value={form.deadline}
                                            onChange={change}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Cover artwork preset</label>
                                    <select
                                        className="form-select mb-2"
                                        value={IMAGE_PRESETS.some(p => p.url === form.image) ? form.image : ''}
                                        onChange={e => setForm({ ...form, image: e.target.value })}
                                    >
                                        <option value="">Choose a preset or enter custom URL below</option>
                                        {IMAGE_PRESETS.map(preset => (
                                            <option key={preset.url} value={preset.url}>{preset.label}</option>
                                        ))}
                                    </select>
                                    <input
                                        className="form-control"
                                        name="image"
                                        value={form.image}
                                        onChange={change}
                                        placeholder="/images/events/hackathon.jpg or https://..."
                                    />
                                </div>

                                <button className="btn btn-primary-teal w-100">
                                    {editId ? 'Save changes' : 'Publish event'}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="col-lg-7">
                        <div className="attendee-panel h-100">
                            {attendeeEvent ? (
                                <>
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                                        <div>
                                            <span className="eyebrow mb-1">ATTENDEE ROSTER · {attendees.length} REGISTERED</span>
                                            <h4 className="mb-0">{attendeeEvent.title}</h4>
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <span className={`status-pill ${attendeeEvent.status}`}>{attendeeEvent.status}</span>
                                            {filteredAttendees.length > 0 && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={exportAttendeesCsv}
                                                >
                                                    <i className="bi bi-download me-1"></i>CSV
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <input
                                        className="form-control mb-3"
                                        placeholder="Search student name or email..."
                                        value={studentSearch}
                                        onChange={e => setStudentSearch(e.target.value)}
                                    />
                                    <div className="table-responsive attendee-table-wrap">
                                        <table className="table align-middle mb-0">
                                            <thead>
                                                <tr>
                                                    <th>Student name</th>
                                                    <th>Email address</th>
                                                    <th>Registered on</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredAttendees.map(item => (
                                                    <tr key={item._id}>
                                                        <td className="fw-semibold">{item.student?.name}</td>
                                                        <td>{item.student?.email}</td>
                                                        <td>{new Date(item.createdAt).toLocaleDateString('en-IN')}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {!filteredAttendees.length && (
                                            <div className="empty-state py-5">
                                                <i className="bi bi-people"></i>
                                                <h5>No students found</h5>
                                                <p className="mb-0">
                                                    {attendees.length ? 'Try another name or email.' : 'No one has registered for this event yet.'}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="empty-state py-5">
                                    <i className="bi bi-people"></i>
                                    <h5>Select an event above</h5>
                                    <p className="mb-0">Click Attendees on any event to view registered students here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default ManageEvents;
