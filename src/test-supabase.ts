import { createClient, SupabaseClient } from '@supabase/supabase-js';
import config from './config/supabase';
import { Logger } from './utils/logger';

class SupabaseTester {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
  }

  public async testConnection(): Promise<boolean> {
    Logger.info('Testing Supabase connection...');
    
    try {
      // Test basic connection by trying to create the table
      const { error } = await this.supabase.rpc('create_abn_table_if_not_exists');
      
      if (error) {
        // If RPC doesn't exist, try to query the table directly
        const { error: queryError } = await this.supabase
          .from('abn_data')
          .select('count')
          .limit(1);
        
        if (queryError) {
          Logger.error('Connection failed:', queryError.message);
          
          if (queryError.message.includes('relation "abn_data" does not exist')) {
            Logger.warning('The abn_data table does not exist.');
            Logger.info('');
            Logger.info('📋 To create the table, follow these steps:');
            Logger.info('1. Go to your Supabase dashboard');
            Logger.info('2. Click "SQL Editor" in the left sidebar');
            Logger.info('3. Copy and paste the SQL from output/create-table.sql');
            Logger.info('4. Click "Run" to execute the SQL');
            Logger.info('');
            Logger.info('Or run this SQL directly:');
            Logger.info(`
CREATE TABLE IF NOT EXISTS abn_data (
  id BIGSERIAL PRIMARY KEY,
  abn VARCHAR(11) NOT NULL,
  entity_name TEXT,
  state VARCHAR(3),
  postcode VARCHAR(4),
  status VARCHAR(10),
  effective_from VARCHAR(8),
  entity_type TEXT,
  record_updated VARCHAR(8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_abn_data_abn ON abn_data(abn);
CREATE INDEX IF NOT EXISTS idx_abn_data_status ON abn_data(status);
CREATE INDEX IF NOT EXISTS idx_abn_data_state ON abn_data(state);
CREATE INDEX IF NOT EXISTS idx_abn_data_postcode ON abn_data(postcode);
            `);
          } else if (queryError.message.includes('JWT')) {
            Logger.warning('Check your Supabase credentials in src/config/supabase.ts');
          }
          
          return false;
        }
      }
      
      Logger.success('Connection successful!');
      
      // Get record count
      const { count, error: countError } = await this.supabase
        .from('abn_data')
        .select('*', { count: 'exact', head: true });
      
      if (countError) {
        Logger.error('Error getting count:', countError);
      } else {
        Logger.info(`Current records in database: ${count || 0}`);
      }
      
      return true;
      
    } catch (error) {
      Logger.error('Connection test failed:', error);
      return false;
    }
  }

  public async checkCredentials(): Promise<boolean> {
    if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY ) {
      Logger.error('Please set your Supabase credentials:');
      Logger.error('   Set SUPABASE_URL and SUPABASE_ANON_KEY environment variables');
      Logger.error('   Or update the values in src/config/supabase.ts');
      Logger.error('');
      Logger.error('You can get these from your Supabase project dashboard:');
      Logger.error('   Project Settings > API');
      return false;
    }
    return true;
  }
}

// Main execution
async function main(): Promise<void> {
  try {
    const tester = new SupabaseTester();
    
    const credentialsValid = await tester.checkCredentials();
    if (!credentialsValid) {
      process.exit(1);
    }

    const connectionSuccessful = await tester.testConnection();
    
    if (connectionSuccessful) {
      Logger.success('Supabase is ready for data upload!');
    } else {
      Logger.warning('Please fix the issues above before uploading data.');
    }
    
  } catch (error) {
    Logger.error('Test failed:', error);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

export default SupabaseTester;
