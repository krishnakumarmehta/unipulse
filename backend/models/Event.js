import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    venue: { type: String, required: true },
    date: { type: Date, required: true },
    deadline: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' }
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);
export default Event;
