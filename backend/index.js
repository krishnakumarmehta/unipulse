import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import { runSeed } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/unipulse_db';

const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(origin => origin.trim()).filter(Boolean)
    : null;

app.use(cors({
    origin: allowedOrigins && allowedOrigins.length ? allowedOrigins : true
}));
app.use(express.json());

let dbConnectPromise = null;
let seededOnce = false;

async function ensureDatabaseReady() {
    if (!JWT_SECRET) {
        throw new Error('JWT_SECRET is missing. Add it to your environment variables.');
    }

    if (mongoose.connection.readyState !== 1) {
        if (!dbConnectPromise) {
            dbConnectPromise = mongoose.connect(MONGO_URL).catch((err) => {
                dbConnectPromise = null;
                throw err;
            });
        }
        await dbConnectPromise;
    }

    if (!seededOnce) {
        seededOnce = true;
        const userCount = await User.estimatedDocumentCount();
        if (userCount === 0) {
            await runSeed({ forceSampleEvents: true });
        }
    }
}

app.use('/api', async (req, res, next) => {
    if (req.path === '/health') return next();
    try {
        await ensureDatabaseReady();
        next();
    } catch (err) {
        res.status(500).json({ message: 'Database connection error', error: err.message });
    }
});

function auth(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Please login first' });

    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

function optionalUser(req) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token || !JWT_SECRET) return null;
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        return null;
    }
}

function allowRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'You are not allowed to perform this action' });
        }
        next();
    };
}

function getRegistrationStatus(event, registered) {
    if (event.status !== 'active') return 'cancelled';
    const now = new Date();
    if (event.date <= now || event.deadline <= now) return 'closed';
    if (registered >= event.capacity) return 'full';
    return 'open';
}

app.get('/', async (req, res) => {
    try {
        await ensureDatabaseReady();
        res.json({
            ok: true,
            service: 'unipulse-api',
            message: 'UniPulse College Event Management API is running',
            database: 'MongoDB Atlas',
            dbState: mongoose.connection.readyState
        });
    } catch (err) {
        res.status(500).json({ ok: false, error: err.message });
    }
});

app.get('/api', async (req, res) => {
    try {
        await ensureDatabaseReady();
        res.json({
            ok: true,
            service: 'unipulse-api',
            message: 'UniPulse College Event Management API is running',
            database: 'MongoDB Atlas',
            dbState: mongoose.connection.readyState
        });
    } catch (err) {
        res.status(500).json({ ok: false, error: err.message });
    }
});

app.get('/api/health', async (req, res) => {
    try {
        await ensureDatabaseReady();
        res.json({ ok: true, service: 'unipulse-api', dbState: mongoose.connection.readyState });
    } catch (err) {
        res.status(500).json({ ok: false, error: err.message });
    }
});

// STUDENT SIGNUP
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must contain at least 6 characters' });
        }

        const oldUser = await User.findOne({ email: email.toLowerCase() });
        if (oldUser) return res.status(409).json({ message: 'Email already registered' });

        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hash, role: 'student' });
        res.status(201).json({ message: 'Student registered successfully', userId: user._id });
    } catch (err) {
        res.status(500).json({ message: 'Signup failed', error: err.message });
    }
});

// LOGIN FOR STUDENT, ORGANIZER AND ADMIN
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid email or password' });

        const token = jwt.sign({ userId: user._id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ message: 'Login successful', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        res.status(500).json({ message: 'Login failed', error: err.message });
    }
});

// GET ALL EVENTS WITH SEARCH AND FILTER
app.get('/api/events', async (req, res) => {
    try {
        const { search, category, type } = req.query;
        const query = { status: 'active' };
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } },
                { venue: { $regex: search, $options: 'i' } }
            ];
            const searchedDate = new Date(search);
            if (!Number.isNaN(searchedDate.getTime()) && search.length >= 8) {
                const nextDate = new Date(searchedDate);
                nextDate.setDate(nextDate.getDate() + 1);
                query.$or.push({ date: { $gte: searchedDate, $lt: nextDate } });
            }
        }
        if (category && category !== 'All') query.category = category;
        if (type === 'upcoming') query.date = { $gte: new Date() };
        if (type === 'past') query.date = { $lt: new Date() };

        const events = await Event.find(query).populate('organizer', 'name').sort({ date: 1 });
        const data = await Promise.all(events.map(async (event) => {
            const registered = await Registration.countDocuments({ event: event._id, status: 'registered' });
            return {
                ...event.toObject(),
                registered,
                availableSeats: Math.max(event.capacity - registered, 0),
                registrationStatus: getRegistrationStatus(event, registered)
            };
        }));
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: 'Could not load events', error: err.message });
    }
});

// EVENT DETAILS
app.get('/api/events/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid event ID' });
        }
        const event = await Event.findById(req.params.id).populate('organizer', 'name');
        if (!event) return res.status(404).json({ message: 'Event not found' });
        const registered = await Registration.countDocuments({ event: event._id, status: 'registered' });

        let isRegistered = false;
        const caller = optionalUser(req);
        if (caller && caller.role === 'student') {
            const existing = await Registration.findOne({ student: caller.userId, event: event._id, status: 'registered' });
            isRegistered = Boolean(existing);
        }

        res.json({
            ...event.toObject(),
            registered,
            availableSeats: Math.max(event.capacity - registered, 0),
            registrationStatus: getRegistrationStatus(event, registered),
            isRegistered
        });
    } catch (err) {
        res.status(400).json({ message: 'Invalid event ID' });
    }
});

// CREATE EVENT - ADMIN OR ORGANIZER
app.post('/api/events', auth, allowRoles('admin', 'organizer'), async (req, res) => {
    try {
        const { title, description, category, venue, date, deadline, capacity, image } = req.body;
        if (!title || !description || !category || !venue || !date || !deadline || !capacity) {
            return res.status(400).json({ message: 'Please fill all event fields' });
        }
        if (new Date(date) <= new Date()) return res.status(400).json({ message: 'Event date must be in the future' });
        if (new Date(deadline) >= new Date(date) || new Date(deadline) < new Date()) {
            return res.status(400).json({ message: 'Deadline must be before event date and cannot be in the past' });
        }
        if (Number(capacity) < 1) return res.status(400).json({ message: 'Capacity must be at least 1' });

        const event = await Event.create({
            title,
            description,
            category,
            venue,
            date,
            deadline,
            capacity: Number(capacity),
            image: image || '',
            organizer: req.user.userId
        });
        res.status(201).json({ message: 'Event created successfully', event });
    } catch (err) {
        res.status(500).json({ message: 'Could not create event', error: err.message });
    }
});

// UPDATE EVENT - ADMIN CAN UPDATE ALL, ORGANIZER ONLY OWN
app.put('/api/events/:id', auth, allowRoles('admin', 'organizer'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid event ID' });
        }
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        if (req.user.role === 'organizer' && event.organizer.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'You can update only your own events' });
        }
        const { title, description, category, venue, date, deadline, capacity, image } = req.body;
        const newDate = date || event.date;
        const newDeadline = deadline || event.deadline;
        if (new Date(newDate) <= new Date()) return res.status(400).json({ message: 'Event date must be in the future' });
        if (new Date(newDeadline) >= new Date(newDate)) return res.status(400).json({ message: 'Deadline must be before event date' });
        if (capacity !== undefined && Number(capacity) < 1) return res.status(400).json({ message: 'Capacity must be at least 1' });

        Object.assign(event, { title, description, category, venue, date: newDate, deadline: newDeadline });
        if (image !== undefined) event.image = image;
        if (capacity !== undefined) event.capacity = Number(capacity);
        const count = await Registration.countDocuments({ event: event._id, status: 'registered' });
        if (event.capacity < count) return res.status(400).json({ message: 'Capacity cannot be less than current registrations' });
        await event.save();
        res.json({ message: 'Event updated successfully', event });
    } catch (err) {
        res.status(400).json({ message: 'Could not update event', error: err.message });
    }
});

// CANCEL EVENT
app.patch('/api/events/:id/cancel', auth, allowRoles('admin', 'organizer'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid event ID' });
        }
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        if (req.user.role === 'organizer' && event.organizer.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'You can cancel only your own events' });
        }
        event.status = 'cancelled';
        await event.save();
        res.json({ message: 'Event cancelled successfully' });
    } catch (err) {
        res.status(400).json({ message: 'Invalid event ID' });
    }
});

// REGISTER FOR EVENT - STUDENTS ONLY
app.post('/api/events/:id/register', auth, allowRoles('student'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid event ID' });
        }
        const event = await Event.findById(req.params.id);
        if (!event || event.status !== 'active') return res.status(404).json({ message: 'Event is not available' });
        if (event.date <= new Date()) return res.status(400).json({ message: 'Registration is closed because the event has passed' });
        if (event.deadline <= new Date()) return res.status(400).json({ message: 'Registration deadline has passed' });

        const oldRegistration = await Registration.findOne({ student: req.user.userId, event: event._id });
        if (oldRegistration && oldRegistration.status === 'registered') {
            return res.status(409).json({ message: 'You have already registered for this event' });
        }
        const count = await Registration.countDocuments({ event: event._id, status: 'registered' });
        if (count >= event.capacity) return res.status(400).json({ message: 'Sorry, this event is full' });

        if (oldRegistration) {
            oldRegistration.status = 'registered';
            await oldRegistration.save();
        } else {
            await Registration.create({ student: req.user.userId, event: event._id });
        }
        res.status(201).json({ message: 'Seat reserved successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Registration failed', error: err.message });
    }
});

// STUDENT'S OWN REGISTRATIONS
app.get('/api/registrations/my', auth, allowRoles('student'), async (req, res) => {
    try {
        const registrations = await Registration.find({ student: req.user.userId, status: 'registered' })
            .populate('event').sort({ createdAt: -1 });
        res.json(registrations);
    } catch (err) {
        res.status(500).json({ message: 'Could not load registrations' });
    }
});

// CANCEL OWN REGISTRATION
app.delete('/api/registrations/:id', auth, allowRoles('student'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid registration ID' });
        }
        const registration = await Registration.findOne({ _id: req.params.id, student: req.user.userId, status: 'registered' });
        if (!registration) return res.status(404).json({ message: 'Registration not found' });
        const event = await Event.findById(registration.event);
        if (event && event.date <= new Date()) return res.status(400).json({ message: 'You cannot cancel after the event has started' });
        registration.status = 'cancelled';
        await registration.save();
        res.json({ message: 'Registration cancelled successfully' });
    } catch (err) {
        res.status(400).json({ message: 'Invalid registration ID' });
    }
});

// EVENTS CREATED BY CURRENT ORGANIZER (ADMIN CAN SEE ALL)
app.get('/api/manage/events', auth, allowRoles('admin', 'organizer'), async (req, res) => {
    try {
        const query = req.user.role === 'admin' ? {} : { organizer: req.user.userId };
        const events = await Event.find(query).populate('organizer', 'name').sort({ createdAt: -1 });
        const data = await Promise.all(events.map(async (event) => {
            const registered = await Registration.countDocuments({ event: event._id, status: 'registered' });
            return {
                ...event.toObject(),
                registered,
                availableSeats: Math.max(event.capacity - registered, 0),
                registrationStatus: getRegistrationStatus(event, registered)
            };
        }));
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: 'Could not load managed events' });
    }
});

// VIEW ATTENDEES FOR AN EVENT (WITH OPTIONAL NAME/EMAIL SEARCH)
app.get('/api/events/:id/registrations', auth, allowRoles('admin', 'organizer'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid event ID' });
        }
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        if (req.user.role === 'organizer' && event.organizer.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'You can view attendees of your own events only' });
        }
        let registrations = await Registration.find({ event: event._id, status: 'registered' })
            .populate('student', 'name email').sort({ createdAt: -1 });

        const search = (req.query.search || '').trim().toLowerCase();
        if (search) {
            registrations = registrations.filter(item =>
                `${item.student?.name || ''} ${item.student?.email || ''}`.toLowerCase().includes(search)
            );
        }
        res.json(registrations);
    } catch (err) {
        res.status(400).json({ message: 'Invalid event ID' });
    }
});

// DASHBOARD COUNTS
app.get('/api/dashboard', auth, async (req, res) => {
    try {
        if (req.user.role === 'student') {
            const myRegistrations = await Registration.find({ student: req.user.userId, status: 'registered' }).populate('event', 'date status');
            const registrations = myRegistrations.length;
            const upcoming = myRegistrations.filter(item => item.event && item.event.status === 'active' && item.event.date >= new Date()).length;
            const activeCampusEvents = await Event.countDocuments({ status: 'active', date: { $gte: new Date() } });
            return res.json({ registrations, upcoming, activeCampusEvents });
        }
        const query = req.user.role === 'admin' ? {} : { organizer: req.user.userId };
        const events = await Event.find(query);
        const eventIds = events.map(event => event._id);
        const registrations = await Registration.countDocuments({ event: { $in: eventIds }, status: 'registered' });
        const activeEvents = events.filter(event => event.status === 'active').length;
        res.json({ totalEvents: events.length, activeEvents, registrations });
    } catch (err) {
        res.status(500).json({ message: 'Could not load dashboard' });
    }
});

if (!process.env.VERCEL) {
    ensureDatabaseReady()
        .then(() => {
            console.log('MongoDB connected successfully');
            app.listen(PORT, () => console.log(`UniPulse API running on port ${PORT}`));
        })
        .catch((err) => {
            console.error('Database connection error:', err.message);
            process.exit(1);
        });
}

export default app;
