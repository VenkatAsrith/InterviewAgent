import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables from server root or parent root
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config(); // fallback to current working directory .env

const config = {
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/interview-agent',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  env: process.env.NODE_ENV || 'development'
};

// Basic check to remind the developer to configure keys
if (!config.geminiApiKey) {
  console.warn('WARNING: GEMINI_API_KEY is not set. AI modules will fall back or fail.');
}

export default config;
