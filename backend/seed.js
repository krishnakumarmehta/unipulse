import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { runSeed } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/unipulse_db';

async function seed() {
    await mongoose.connect(MONGO_URL);
    console.log('Connected to MongoDB');
    const { inserted, updated, regCount } = await runSeed({ forceSampleEvents: true });
    console.log(`Seed complete: ${inserted} new sample events added, ${updated} updated with images, ${regCount} new sample registrations added.`);
    await mongoose.disconnect();
}

seed().catch(async (err) => {
    console.error('Seed failed:', err.message);
    await mongoose.disconnect();
    process.exit(1);
});
