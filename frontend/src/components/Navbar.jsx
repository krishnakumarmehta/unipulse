import { Link, NavLink, useNavigate } from 'react-router-dom';

function Navbar({ user, setUser }) {
    const navigate = useNavigate();

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-dark unipulse-nav">
            <div className="container">
                <Link className="navbar-brand d-inline-flex align-items-center" to={user ? '/dashboard' : '/events'}>
                    <img src="/logo.svg" alt="UniPulse" className="brand-logo" />
                    uni<span className="brand-accent">pulse.</span>
                </Link>
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#mainNav"
                    aria-controls="mainNav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="mainNav">
                    <div className="navbar-nav ms-auto align-items-lg-center gap-2 gap-lg-3">
                        <NavLink className="nav-link" to="/events">Explore Events</NavLink>
                        {user && <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>}
                        {user?.role === 'student' && (
                            <NavLink className="nav-link" to="/my-registrations">My Passes</NavLink>
                        )}
                        {(user?.role === 'admin' || user?.role === 'organizer') && (
                            <NavLink className="nav-link" to="/manage-events">Manage Events</NavLink>
                        )}
                        {user ? (
                            <div className="d-flex align-items-center gap-2 ms-lg-2 mt-2 mt-lg-0">
                                <span className="nav-role-badge">{user.role}</span>
                                <button className="btn btn-outline-light btn-sm nav-logout px-3" onClick={logout}>
                                    <i className="bi bi-box-arrow-right me-1"></i>Logout
                                </button>
                            </div>
                        ) : (
                            <Link className="btn btn-accent btn-sm px-3 ms-lg-2" to="/login">
                                Sign in
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
export default Navbar;
