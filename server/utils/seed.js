import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from '../config/db.js';
import Candidate from '../models/candidate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('🧹 Clearing existing candidates...');
    await Candidate.deleteMany({});

    // Read seed file
    const filePath = path.join(__dirname, '../data/candidates.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const candidates = JSON.parse(rawData);

    console.log(`🌱 Seeding ${candidates.length} candidates...`);
    await Candidate.insertMany(candidates);

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
