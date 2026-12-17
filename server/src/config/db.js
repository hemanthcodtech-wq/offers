import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

let pool = null;
let sqlClient = null;

const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;

if (connectionString) {
  const { default: pg } = await import('pg');
  const { Pool } = pg;

  const isLocal =
    connectionString.includes('127.0.0.1') ||
    connectionString.includes('localhost') ||
    connectionString.includes('sslmode=disable');

  pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false }
  });

  // Tagged-template SQL helper returning rows array (drop-in compatible with @neondatabase/serverless)
  sqlClient = async (strings, ...values) => {
    let text = '';
    for (let i = 0; i < strings.length; i++) {
      text += strings[i];
      if (i < values.length) {
        text += `$${i + 1}`;
      }
    }
    const result = await pool.query(text, values);
    return result.rows;
  };

  console.log(`⚡ Connected to PostgreSQL (${isLocal ? 'Local EC2' : 'Remote SSL'})!`);
} else {
  console.log('⚠️ DATABASE_URL not set in server/.env — Using in-memory fallback.');
}

export const sql = sqlClient;
export const isDbConnected = () => Boolean(sqlClient);
