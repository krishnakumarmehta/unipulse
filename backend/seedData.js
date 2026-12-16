import bcrypt from 'bcrypt';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';

function daysFromNow(days, hour = 10, minute = 0) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, minute, 0, 0);
    return d;
}

export function getSampleEvents() {
    return [
        {
            title: 'UniPulse Annual Tech Hackathon 2026',
            description: 'A 24-hour coding sprint where student teams build solutions for smart campuses, sustainability, and student productivity with industry mentors.',
            category: 'Competition',
            venue: 'Main Innovation Lab & Block C',
            date: daysFromNow(14, 9, 0),
            deadline: daysFromNow(11, 23, 59),
            capacity: 120,
            image: '/images/events/hackathon.jpg'
        },
        {
            title: 'UI/UX & Product Design Workshop',
            description: 'Hands-on session covering user research, rapid wireframing in Figma, and building accessible interfaces for web and mobile products.',
            category: 'Workshop',
            venue: 'Seminar Hall 2, Academic Block A',
            date: daysFromNow(5, 14, 0),
            deadline: daysFromNow(4, 18, 0),
            capacity: 60,
            image: '/images/events/ui-ux-workshop.jpg'
        },
        {
            title: 'Unplugged Evenings: Acoustic & Open Mic',
            description: 'An evening of live acoustic performances, spoken-word poetry, and unplugged music under the stars. Open to solo artists and campus bands.',
            category: 'Cultural',
            venue: 'Central Amphitheatre',
            date: daysFromNow(8, 18, 30),
            deadline: daysFromNow(7, 17, 0),
            capacity: 250,
            image: '/images/events/acoustic-night.svg'
        },
        {
            title: 'Full-Stack Web Apps with React & MongoDB',
            description: 'Build and deploy a complete REST-backed web application from scratch. Bring your laptop with Node.js and VS Code ready.',
            category: 'Technology',
            venue: 'Computer Lab 4, IT Wing',
            date: daysFromNow(10, 10, 30),
            deadline: daysFromNow(8, 23, 59),
            capacity: 70,
            image: '/images/events/web-dev.svg'
        },
        {
            title: 'Inter-Departmental Futsal Cup',
            description: 'Five-a-side knockout futsal tournament for all departments. Register as a team captain or individual player to join a squad.',
            category: 'Sports',
            venue: 'College Sports Complex Turf',
            date: daysFromNow(18, 8, 0),
            deadline: daysFromNow(15, 20, 0),
            capacity: 160,
            image: '/images/events/futsal.svg'
        },
        {
            title: 'AI in Healthcare & Diagnostics Seminar',
            description: 'Keynote talk and Q&A with guest researchers on how machine learning transforms medical imaging and clinical workflows.',
            category: 'Seminar',
            venue: 'Dr. APJ Abdul Kalam Auditorium',
            date: daysFromNow(7, 11, 0),
            deadline: daysFromNow(6, 17, 0),
            capacity: 200,
            image: '/images/events/ai-healthcare.svg'
        },
        {
            title: 'RoboSprint: Autonomous Line Follower',
            description: 'Put your embedded systems and PID tuning skills to the test on a multi-loop track with sharp turns and speed zones.',
            category: 'Competition',
            venue: 'Mechanical Workshop Bay',
            date: daysFromNow(22, 10, 0),
            deadline: daysFromNow(19, 23, 59),
            capacity: 80,
            image: '/images/events/roborace.svg'
        },
        {
            title: 'Campus Visual Storytelling Photo Walk',
            description: 'Learn framing, natural lighting, and candid storytelling during a guided golden-hour photo walk across campus.',
            category: 'Workshop',
            venue: 'Heritage Clock Tower Lawn',
            date: daysFromNow(12, 16, 30),
            deadline: daysFromNow(10, 21, 0),
            capacity: 40,
            image: '/images/events/photography-walk.svg'
        },
        {
            title: 'Rhythm & Roots: Classical & Folk Showcase',
            description: 'Celebrate diverse dance traditions with solo, duet, and group showcases from campus cultural clubs and invited teams.',
            category: 'Cultural',
            venue: 'Main Auditorium',
            date: daysFromNow(26, 17, 30),
            deadline: daysFromNow(23, 23, 59),
            capacity: 350,
            image: '/images/events/dance-fest.jpg'
        },
        {
            title: 'Cloud Native & Docker Bootcamp',
            description: 'Practical introduction to Linux containers, Dockerfiles, multi-container apps with Compose, and deploying microservices.',
            category: 'Technology',
            venue: 'CSE Smart Classroom 301',
            date: daysFromNow(16, 13, 30),
            deadline: daysFromNow(14, 23, 59),
            capacity: 65,
            image: '/images/events/cloud-docker.svg'
        },
        {
            title: 'Intro to Open Source & Git Workflow',
            description: 'Completed beginner session on Git branching, pull requests, and contributing to campus and global open-source projects.',
            category: 'Workshop',
            venue: 'Seminar Hall 1, Academic Block B',
            date: daysFromNow(-6, 15, 0),
            deadline: daysFromNow(-8, 23, 59),
            capacity: 80,
            image: '/images/events/web-dev.svg'
        },
        {
            title: 'Annual Freshers Cultural Welcome 2026',
            description: 'Recap of our welcome celebration featuring music, theatre skits, and student club showcases.',
            category: 'Cultural',
            venue: 'Main Auditorium',
            date: daysFromNow(-12, 17, 0),
            deadline: daysFromNow(-14, 23, 59),
            capacity: 300,
            image: '/images/events/acoustic-night.svg'
        }
    ];
}

export async function runSeed({ forceSampleEvents = true } = {}) {
    let admin = await User.findOne({ email: 'admin@college.edu' });
    if (!admin) {
        const adminPassword = await bcrypt.hash('Admin@123', 10);
        admin = await User.create({
            name: 'College Admin',
            email: 'admin@college.edu',
            password: adminPassword,
            role: 'admin'
        });
    }

    let organizer = await User.findOne({ role: { $in: ['organizer', 'admin'] } });
    if (!organizer) {
        const password = await bcrypt.hash('Organizer@123', 10);
        organizer = await User.create({
            name: 'Event Organizer',
            email: 'organizer@college.edu',
            password,
            role: 'organizer'
        });
    }

    let inserted = 0;
    let updated = 0;
    let regCount = 0;

    if (forceSampleEvents) {
        const sampleEvents = getSampleEvents();
        const seededEvents = [];
        for (const item of sampleEvents) {
            let event = await Event.findOne({ title: item.title });
            if (!event) {
                event = await Event.create({ ...item, organizer: organizer._id, status: 'active' });
                inserted++;
            } else if (event.image !== item.image) {
                event.image = item.image;
                await event.save();
                updated++;
            }
            seededEvents.push(event);
        }

        const sampleStudents = [
            { name: 'Aarav Sharma', email: 'aarav.sharma@college.edu' },
            { name: 'Priya Patel', email: 'priya.patel@college.edu' },
            { name: 'Rohan Verma', email: 'rohan.verma@college.edu' },
            { name: 'Ananya Iyer', email: 'ananya.iyer@college.edu' },
            { name: 'Kabir Mehta', email: 'kabir.mehta@college.edu' },
            { name: 'Sneha Nair', email: 'sneha.nair@college.edu' }
        ];

        const studentPassword = await bcrypt.hash('Student@123', 10);
        const students = [];
        for (const s of sampleStudents) {
            let user = await User.findOne({ email: s.email });
            if (!user) {
                user = await User.create({ name: s.name, email: s.email, password: studentPassword, role: 'student' });
            }
            students.push(user);
        }

        for (let i = 0; i < seededEvents.length; i++) {
            const event = seededEvents[i];
            const attendeeTarget = 3 + (i % 4);
            for (let j = 0; j < attendeeTarget; j++) {
                const student = students[(i + j) % students.length];
                const existingReg = await Registration.findOne({ student: student._id, event: event._id });
                if (!existingReg) {
                    await Registration.create({ student: student._id, event: event._id, status: 'registered' });
                    regCount++;
                }
            }
        }
    }

    return { inserted, updated, regCount };
}
