import { config as dotenvConfig } from 'dotenv';
import { SupabaseConfig } from '../types';

// Load environment variables from .env file
dotenvConfig();

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set in environment variables or .env file');
}

const config: SupabaseConfig = {
  SUPABASE_URL: process.env.SUPABASE_URL!,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY!
};

export default config;

