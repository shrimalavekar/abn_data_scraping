import fs from 'fs';
import path from 'path';
import XMLStream from 'xml-stream';
import { ABRRecord, CSVRecord } from './types';
import { Logger } from './utils/logger';
import { DataCleaner } from './utils/data-cleaner';

// Use require for fast-csv as it doesn't have proper TypeScript support
const fastcsv = require('fast-csv');

class XMLToCSVConverter {
  private xmlFilePath: string;
  private csvFilePath: string;
  private readonly RECORD_TAG = 'ABR';

  constructor(xmlFileName: string = '20250813_Public01.xml') {
    this.xmlFilePath = path.join(__dirname, '..', 'inputDoc', xmlFileName);
    this.csvFilePath = path.join(__dirname, '..', 'output', 'abn_data.csv');
  }

  private checkInputFile(): void {
    if (!fs.existsSync(this.xmlFilePath)) {
      Logger.error(`Input file not found: ${this.xmlFilePath}`);
      process.exit(1);
    }
  }

  private convertABRToCSV(abrRecord: ABRRecord): CSVRecord {
    // Clean and validate all data fields
    const rawData = {
      abn: abrRecord.ABN?.['$text'] || '',
      entity_name: abrRecord.MainEntity?.NonIndividualName?.NonIndividualNameText || '',
      state: abrRecord.MainEntity?.BusinessAddress?.AddressDetails?.State || '',
      postcode: abrRecord.MainEntity?.BusinessAddress?.AddressDetails?.Postcode || '',
      status: abrRecord.ABN?.['$']?.status || '',
      effective_from: abrRecord.ABN?.['$']?.ABNStatusFromDate || '',
      entity_type: abrRecord.EntityType?.EntityTypeText || '',
      record_updated: abrRecord['$']?.recordLastUpdatedDate || ''
    };

    // Apply data cleaning to each field
    return {
      abn:rawData.abn,
      entity_name: DataCleaner.cleanText(rawData.entity_name),
      state:rawData.state,
      postcode: rawData.postcode,
      status: rawData.status,
      effective_from: rawData.effective_from,
      entity_type: DataCleaner.cleanText(rawData.entity_type),
      record_updated: rawData.record_updated
    };
  }

  public async convert(): Promise<number> {
    try {
      this.checkInputFile();

      Logger.info(`Processing: ${this.xmlFilePath}`);
      Logger.info(`Output will be saved to: ${this.csvFilePath}`);

      const stream = fs.createReadStream(this.xmlFilePath);
      const xml = new XMLStream(stream);

      const ws = fs.createWriteStream(this.csvFilePath);
      const csvStream = fastcsv.format({ headers: true });
      csvStream.pipe(ws);

      let recordCount = 0;

      return new Promise((resolve, reject) => {
        xml.on(`endElement: ${this.RECORD_TAG}`, (item: ABRRecord) => {
          const csvRow = this.convertABRToCSV(item);
          
          // Only write valid records to CSV
          if (DataCleaner.isValidRecord(csvRow)) {
            csvStream.write(csvRow);
            recordCount++;
            
            if (recordCount % 1000 === 0) {
              Logger.progress(recordCount, 0, 'Processed valid records');
            }
          }
        });

        xml.on('end', () => {
          csvStream.end();
          Logger.success(`Finished! Processed ${recordCount} valid records from ${path.basename(this.xmlFilePath)}`);
          resolve(recordCount);
        });

        xml.on('error', (err: Error) => {
          Logger.error('XML parse error:', err);
          reject(err);
        });

        stream.on('error', (err: Error) => {
          Logger.error('File read error:', err);
          reject(err);
        });
      });

    } catch (error) {
      Logger.error('Conversion failed:', error);
      throw error;
    }
  }

  public static async processAllFiles(): Promise<void> {
    try {
      const dataDir = path.join(__dirname, '..', 'inputDoc');
      const outputDir = path.join(__dirname, '..', 'output');
      
      // Ensure output directory exists
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Get all XML files in the directory
      const files = fs.readdirSync(dataDir)
        .filter(file => file.endsWith('.xml') && file.startsWith('20250813_Public'))
        .sort(); // Sort to process in order

      Logger.info(`Found ${files.length} XML files to process`);
      
      let totalRecords = 0;
      const startTime = Date.now();

      // Process each file
      for (let i = 0; i < 1; i++) {  // 1 file for testing need to change to files.length for all files
        const fileName = files[i];
        Logger.info(`\n=== Processing file ${i + 1}/${files.length}: ${fileName} ===`);
        
        const converter = new XMLToCSVConverter(fileName);
        const recordCount = await converter.convert();
        totalRecords += recordCount;
        
        Logger.info(`Completed ${fileName} - ${recordCount} records`);
      }

      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000);
      
      Logger.success(`\n🎉 ALL FILES PROCESSED SUCCESSFULLY! 🎉`);
      Logger.success(`Total records processed: ${totalRecords.toLocaleString()}`);
      Logger.success(`Total processing time: ${duration} seconds`);
      Logger.success(`Average time per file: ${Math.round(duration / files.length)} seconds`);
      Logger.success(`Output directory: ${outputDir}`);

    } catch (error) {
      Logger.error('Batch processing failed:', error);
      throw error;
    }
  }
}

// Main execution
async function main(): Promise<void> {
  try {
    // Check if we should process all files or just one
    const args = process.argv.slice(2);
    
    if (args.includes('--all') || args.includes('-a')) {
      // Process all files
      await XMLToCSVConverter.processAllFiles();
    } else {
      // Process single file (default behavior)
      const converter = new XMLToCSVConverter();
      await converter.convert();
    }
  } catch (error) {
    Logger.error('Script failed:', error);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

export default XMLToCSVConverter;
