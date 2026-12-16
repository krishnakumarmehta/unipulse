import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Events from './pages/Events.jsx';
import EventDetails from './pages/EventDetails.jsx';
import MyRegistrations from './pages/MyRegistrations.jsx';
import ManageEvents from './pages/ManageEvents.jsx';

function AppContent({ user, setUser }) {
    const location = useLocation();
    const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || (location.pathname === '/' && !user);

    function Protected({ children, roles }) {
        if (!user || !localStorage.getItem('token')) return <Navigate to="/login" replace />;
        if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
        return children;
    }

    return (
        <>
            <Navbar user={user} setUser={setUser} />
            <Routes>
                <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Login setUser={setUser} />} />
                <Route path="/login" element={<Login setUser={setUser} />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/events" element={<Events user={user} />} />
                <Route path="/events/:id" element={<EventDetails user={user} />} />
                <Route path="/dashboard" element={<Protected><Dashboard user={user} /></Protected>} />
                <Route path="/my-registrations" element={<Protected roles={['student']}><MyRegistrations /></Protected>} />
                <Route path="/manage-events" element={<Protected roles={['admin', 'organizer']}><ManageEvents user={user} /></Protected>} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            {!isAuthPage && (
                <footer className="site-footer">
                    <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span>© 2026 UniPulse · Campus Event &amp; Registration Hub</span>
                        <span>Built with React, Express &amp; MongoDB</span>
                    </div>
                </footer>
            )}
        </>
    );
}

function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
    return (
        <BrowserRouter>
            <AppContent user={user} setUser={setUser} />
        </BrowserRouter>
    );
}
export default App;
