import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Fallback in-memory fallback store if NEON_DATABASE_URL is not yet provided by user
let sqlClient = null;

if (process.env.DATABASE_URL || process.env.NEON_DATABASE_URL) {
  const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  sqlClient = neon(connectionString);
  console.log('⚡ Connected to Neon Postgres Database!');
} else {
  console.log('⚠️ NEON_DATABASE_URL not set in server/.env — Using robust mock-store fallback until connected.');
}

export const sql = sqlClient;
export const isDbConnected = () => !!sqlClient;
