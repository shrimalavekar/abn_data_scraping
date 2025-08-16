# XML to CSV Converter for ABN Data

A TypeScript-based tool for converting Australian Business Number (ABN) XML files to CSV format and uploading the processed data to Supabase.

## 🚀 Features

- **XML Processing**: Stream-based XML parsing for efficient memory usage
- **Data Cleaning**: Automatic cleaning and validation of business data
- **CSV Export**: Convert processed data to CSV format
- **Supabase Integration**: Upload cleaned data to Supabase database
- **Batch Processing**: Process multiple XML files efficiently
- **Progress Tracking**: Real-time progress monitoring during processing
- **Error Handling**: Comprehensive error handling and logging

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account and project
- TypeScript knowledge (for development)

## 🛠️ Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase credentials**
   
   Create a `.env` file in the project root with your Supabase credentials:
   ```bash
   # Copy the template
   cp env.template .env
   
   # Edit the .env file with your actual credentials
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
   
   **Note**: The `.env` file is already in `.gitignore` to keep your credentials secure.

## 📁 Project Structure

```
dataScraping/
├── inputDoc/                 # XML input files
│   ├── 20250813_Public01.xml
│   ├── 20250813_Public02.xml
│   └── ...
├── output/                   # Generated files
│   ├── abn_data.csv         # Processed CSV data
│   └── create-table.sql     # Database schema
├── src/
│   ├── config/
│   │   └── supabase.ts      # Supabase configuration
│   ├── types/
│   │   ├── index.ts         # TypeScript type definitions
│   │   └── xml-stream.d.ts  # XML stream type definitions
│   ├── utils/
│   │   ├── data-cleaner.ts  # Data cleaning utilities
│   │   └── logger.ts        # Logging utilities
│   ├── main.ts              # Main conversion logic
│   ├── upload-to-supabase.ts # Supabase upload functionality
│   └── test-supabase.ts     # Supabase connection testing
├── package.json
├── tsconfig.json
└── README.md
```

## 🗄️ Database Schema

The tool creates and populates an `abn_data` table with the following structure:

```sql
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
```

## 🚀 Usage

### 1. Process Single XML File

```bash
# Build and run (processes 20250813_Public01.xml by default)
npm start

# Or run in development mode
npm run dev
```

### 2. Process All XML Files

```bash
# Process all XML files in inputDoc directory
npm run start:all

# Or in development mode
npm run dev:all
```

### 3. Upload to Supabase

```bash
# Upload processed CSV data to Supabase
npm run upload

# Or in development mode
npm run dev:upload
```

### 4. Test Supabase Connection

```bash
# Test Supabase connectivity
npm run test-supabase

# Or in development mode
npm run dev:test
```

### 5. Test Data Cleaner

```bash
# Test data cleaning functionality
npm run test-cleaner

# Or in development mode
npm run dev:test-cleaner
```

## 📊 Data Processing

### Input Data Structure

The tool processes XML files containing ABN (Australian Business Number) records with the following structure:

```xml
<ABR>
  <ABN status="Active" ABNStatusFromDate="20200101">12345678901</ABN>
  <EntityType>
    <EntityTypeText>Company</EntityTypeText>
  </EntityType>
  <MainEntity>
    <NonIndividualName>
      <NonIndividualNameText>Example Company Pty Ltd</NonIndividualNameText>
    </NonIndividualName>
    <BusinessAddress>
      <AddressDetails>
        <State>NSW</State>
        <Postcode>2000</Postcode>
      </AddressDetails>
    </BusinessAddress>
  </MainEntity>
</ABR>
```

### Output Data Structure

Processed data is converted to CSV format with the following columns:

| Column | Description | Type |
|--------|-------------|------|
| `abn` | Australian Business Number | VARCHAR(11) |
| `entity_name` | Business/Entity Name | TEXT |
| `state` | State/Territory | VARCHAR(3) |
| `postcode` | Postal Code | VARCHAR(10) |
| `status` | ABN Status | VARCHAR(10) |
| `effective_from` | Status Effective Date | VARCHAR(8) |
| `entity_type` | Type of Entity | TEXT |
| `record_updated` | Record Update Date | VARCHAR(8) |

## 🔧 Configuration

### Supabase Setup

1. Create a new Supabase project
2. Get your project URL and anon key from Project Settings > API
3. Update `src/config/supabase.ts` with your credentials
4. Run the SQL from `output/create-table.sql` in your Supabase SQL Editor

### Environment Variables

You can also use environment variables:

```bash
export SUPABASE_URL="your-supabase-url"
export SUPABASE_ANON_KEY="your-supabase-anon-key"
```

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Build and process default XML file |
| `npm run start:all` | Build and process all XML files |
| `npm run upload` | Build and upload to Supabase |
| `npm run test-supabase` | Test Supabase connection |
| `npm run test-cleaner` | Test data cleaning |
| `npm run dev` | Development mode (single file) |
| `npm run dev:all` | Development mode (all files) |
| `npm run dev:upload` | Development mode upload |
| `npm run dev:test` | Development mode test |
| `npm run build` | Build TypeScript to JavaScript |
| `npm run clean` | Clean build directory |
| `npm run type-check` | TypeScript type checking |

## 🛡️ Data Cleaning

The tool includes comprehensive data cleaning:

- **Text Normalization**: Removes extra whitespace and special characters
- **Validation**: Ensures required fields are present
- **Format Standardization**: Standardizes data formats
- **Duplicate Prevention**: Filters out invalid or duplicate records

## 📈 Performance

- **Stream Processing**: Memory-efficient XML parsing
- **Batch Uploads**: Configurable batch sizes for Supabase uploads
- **Progress Tracking**: Real-time progress monitoring
- **Error Recovery**: Graceful error handling and recovery

## 🐛 Troubleshooting

### Common Issues

1. **CSV file not found**
   - Run `npm start` first to generate the CSV file

2. **Supabase connection errors**
   - Verify your Supabase credentials in `src/config/supabase.ts`
   - Ensure your Supabase project is active

3. **XML parsing errors**
   - Check that XML files are valid and not corrupted
   - Verify file paths in `inputDoc/` directory

4. **Memory issues with large files**
   - The tool uses streaming, but very large files may require more memory
   - Consider processing files individually

### Logs

The tool provides detailed logging:
- **Info**: General processing information
- **Progress**: Real-time progress updates
- **Warning**: Non-critical issues
- **Error**: Critical errors that stop processing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the logs for error details
3. Create an issue with detailed information

---

**Note**: This tool is designed for processing Australian Business Number (ABN) data. Ensure you comply with relevant data protection and privacy regulations when using this tool.
