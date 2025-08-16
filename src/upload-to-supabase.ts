import fs from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import config from "./config/supabase";
import { CSVRecord, DatabaseRecord } from "./types";
import { Logger } from "./utils/logger";
import { DataCleaner } from "./utils/data-cleaner";

// Use require for fast-csv as it doesn't have proper TypeScript support
const fastcsv = require("fast-csv");

class SupabaseUploader {
  private supabase: SupabaseClient;
  private csvFilePath: string;
  private readonly BATCH_SIZE = 1000;

  constructor() {
    this.supabase = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
    this.csvFilePath = path.join(__dirname, "..", "output", "abn_data.csv");
  }

  private checkCSVFile(): void {
    if (!fs.existsSync(this.csvFilePath)) {
      Logger.error(
        'CSV file not found. Please run "npm start" first to generate the CSV file.'
      );
      Logger.error(`Expected file: ${this.csvFilePath}`);
      process.exit(1);
    }
  }

  private checkCredentials(): void {
    if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY) {
      Logger.error("Please set your Supabase credentials:");
      Logger.error(
        "   Set SUPABASE_URL and SUPABASE_ANON_KEY environment variables"
      );
      Logger.error("   Or update the values in src/config/supabase.ts");
      Logger.error("");
      Logger.error("You can get these from your Supabase project dashboard:");
      Logger.error("   Project Settings > API");
      process.exit(1);
    }
  }

  private hasEmptyValues(record: CSVRecord): boolean {
    // Check if any required or important fields are empty
    return (
      !record.abn ||
      !record.entity_name ||
      !record.state ||
      !record.postcode ||
      !record.status
    );
  }

  private cleanRecord(record: CSVRecord): CSVRecord {
    // Apply additional cleaning to ensure data is clean before upload
    return {
      abn: record.abn,
      entity_name: DataCleaner.cleanText(record.entity_name),
      state: record.state,
      postcode: record.postcode,
      status: record.status,
      effective_from: record.effective_from,
      entity_type: DataCleaner.cleanText(record.entity_type),
      record_updated: record.record_updated
    };
  }

  private convertToDatabaseRecord(csvRecord: CSVRecord): DatabaseRecord {
    return {
      ...csvRecord,
      created_at: new Date().toISOString(),
    };
  }

  private async createTable(): Promise<void> {
    Logger.info("Creating table if it doesn't exist...");

    const { error } = await this.supabase.rpc("create_abn_table_if_not_exists");

    if (error) {
      Logger.warning(
        "Table creation RPC not available, you may need to create the table manually."
      );
      Logger.info("SQL to create table:");
      Logger.info(`
CREATE TABLE IF NOT EXISTS abn_data (
  id BIGSERIAL PRIMARY KEY,
  abn VARCHAR(11) NOT NULL,
  entity_name TEXT,
  state VARCHAR(3),
  postcode VARCHAR(10),
  status VARCHAR(10),
  effective_from VARCHAR(8),
  entity_type TEXT,
  record_updated VARCHAR(8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on ABN for faster lookups
CREATE INDEX IF NOT EXISTS idx_abn_data_abn ON abn_data(abn);
CREATE INDEX IF NOT EXISTS idx_abn_data_status ON abn_data(status);
CREATE INDEX IF NOT EXISTS idx_abn_data_state ON abn_data(state);
      `);
    } else {
      Logger.success("Table created successfully!");
    }
  }

  private async clearDatabase(): Promise<void> {
    Logger.info("Clearing existing data from database...");

    const { error } = await this.supabase
      .from("abn_data")
      .delete()
      .neq("id", 0); // Delete all records

    if (error) {
      Logger.warning(
        "Could not clear database automatically. Please clear manually via SQL Editor."
      );
      Logger.info("Run this SQL: TRUNCATE TABLE abn_data;");
    } else {
      Logger.success("Database cleared successfully!");
    }
  }

  private async uploadBatch(records: DatabaseRecord[]): Promise<void> {
    const { error } = await this.supabase.from("abn_data").insert(records);

    if (error) {
      throw new Error(`Upload error: ${error.message}`);
    }
  }

  public async upload(): Promise<void> {
    try {
      this.checkCredentials();
      this.checkCSVFile();

      Logger.info("Starting upload to Supabase...");
      Logger.info(`Reading CSV file: ${this.csvFilePath}`);

      const records: DatabaseRecord[] = [];
      let recordCount = 0;
      let skippedCount = 0;

      return new Promise((resolve, reject) => {
        fs.createReadStream(this.csvFilePath)
          .pipe(fastcsv.parse({ headers: true }))
          .on("data", (row: CSVRecord) => {
            // Clean the record first
            const cleanedRecord = this.cleanRecord(row);
            
            // Skip records with empty values or invalid data
            if (this.hasEmptyValues(cleanedRecord) || !DataCleaner.isValidRecord(cleanedRecord)) {
              skippedCount++;
              if (skippedCount % 1000 === 0) {
                Logger.info(
                  `Skipped ${skippedCount} records with empty or invalid values`
                );
              }
              return;
            }

            records.push(this.convertToDatabaseRecord(cleanedRecord));

            recordCount++;
            if (recordCount % 10000 === 0) {
              Logger.progress(recordCount, 0, "Processed records");
            }
          })
          .on("end", async () => {
            Logger.success(`CSV parsing completed.`);
            Logger.info(
              `Total records processed: ${recordCount + skippedCount}`
            );
            Logger.info(`Valid records to upload: ${recordCount}`);
            Logger.info(`Skipped records (empty or invalid values): ${skippedCount}`);
            Logger.info("Starting batch upload to Supabase...");

            try {
              await this.createTable();
              await this.clearDatabase(); // Clear existing data

              let uploadedCount = 0;
              const totalBatches = Math.ceil(records.length / this.BATCH_SIZE);

              for (let i = 0; i < records.length; i += this.BATCH_SIZE) {
                const batch = records.slice(i, i + this.BATCH_SIZE);

                await this.uploadBatch(batch);

                uploadedCount += batch.length;
                const currentBatch = Math.floor(i / this.BATCH_SIZE) + 1;

                Logger.progress(
                  uploadedCount,
                  records.length,
                  `Uploaded batch ${currentBatch}/${totalBatches}`
                );
              }

              Logger.success("Upload completed successfully!");
              Logger.success(`Total records uploaded: ${uploadedCount}`);
              Logger.info(`Total records skipped (empty or invalid): ${skippedCount}`);
              resolve();
            } catch (error) {
              Logger.error("Upload failed:", error);
              reject(error);
            }
          })
          .on("error", (error: Error) => {
            Logger.error("CSV parsing error:", error);
            reject(error);
          });
      });
    } catch (error) {
      Logger.error("Upload failed:", error);
      throw error;
    }
  }
}

// Main execution
async function main(): Promise<void> {
  try {
    const uploader = new SupabaseUploader();
    await uploader.upload();
  } catch (error) {
    Logger.error("Script failed:", error);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

export default SupabaseUploader;
