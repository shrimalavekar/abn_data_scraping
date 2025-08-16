/**
 * Data cleaning utilities to ensure only clean, plain text data is uploaded
 */

export class DataCleaner {
  
//    * Clean text by removing special characters and normalizing whitespace
 
  static cleanText(text: string): string {
    if (!text || typeof text !== 'string') {
      return '';
    }

    return text
      // Remove HTML entities and special characters
      .replace(/&[a-zA-Z0-9#]+;/g, '') // Remove HTML entities like &amp;, &nbsp;, etc.
      .replace(/^[\d\s&]+/, '') // Remove starting numbers, spaces, and ampersands
      .replace(/[^\w\s\,()&]/g, '') // Keep only alphanumeric, spaces, hyphens, dots, commas, parentheses, ampersands, apostrophes, hash, at
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim(); // Remove leading/trailing whitespace

  }


//    * Check if a record has valid data after cleaning

  static isValidRecord(record: any): boolean {
    return !!(
      record.abn &&
      record.entity_name &&
      record.state &&
      record.postcode &&
      record.status &&
      record.abn.length > 0 &&
      record.entity_name.length > 0 &&
      record.state.length > 0 &&
      record.postcode.length > 0 &&
      record.status.length > 0
    );
  }
}
