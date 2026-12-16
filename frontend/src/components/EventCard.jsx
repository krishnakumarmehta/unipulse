import { Link } from 'react-router-dom';

function EventCard({ event }) {
    const date = new Date(event.date);
    const fillRatio = event.capacity > 0 ? Math.min((event.registered / event.capacity) * 100, 100) : 0;

    let seatTag = { label: 'Open', cls: 'open' };
    if (event.availableSeats <= 0) {
        seatTag = { label: 'Full', cls: 'full' };
    } else if (event.availableSeats <= Math.max(5, Math.ceil(event.capacity * 0.2))) {
        seatTag = { label: 'Filling Fast', cls: 'fast' };
    }

    return (
        <div className="event-card h-100">
            <div className={`event-card-top ${event.image ? 'has-image' : ''}`}>
                {event.image && <img className="event-card-img" src={event.image} alt={event.title} />}
                <span className="event-category">{event.category}</span>
                <span className="event-date">
                    <strong>{date.toLocaleDateString('en-IN', { day: '2-digit' })}</strong>
                    <small>{date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</small>
                </span>
            </div>
            <div className="event-card-body">
                <h5>{event.title}</h5>
                <p>{event.description}</p>
                <div className="event-meta">
                    <i className="bi bi-geo-alt-fill"></i>
                    <span className="text-truncate">{event.venue}</span>
                </div>
                <div className="event-meta">
                    <i className="bi bi-clock-fill"></i>
                    <span>{date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className="seat-line">
                    <span className={`seat-status-tag ${seatTag.cls}`}>{seatTag.label} · {event.availableSeats} left</span>
                    <span>{event.registered}/{event.capacity}</span>
                </div>
                <div className="progress seat-progress">
                    <div className="progress-bar" style={{ width: `${fillRatio}%` }}></div>
                </div>
                <Link className="btn btn-primary-teal w-100 mt-3" to={`/events/${event._id}`}>
                    View Details <i className="bi bi-arrow-up-right ms-1"></i>
                </Link>
            </div>
        </div>
    );
}
export default EventCard;
