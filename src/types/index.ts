// XML Record Types
export interface ABRRecord {
  ABN: {
    $: {
      status: string;
      ABNStatusFromDate: string;
    };
    $text: string;
  };
  EntityType: {
    EntityTypeInd: string;
    EntityTypeText: string;
  };
  MainEntity: {
    NonIndividualName: {
      NonIndividualNameText: string;
      $: {
        type: string;
      };
    };
    BusinessAddress: {
      AddressDetails: {
        State: string;
        Postcode: string;
      };
    };
  };
  ASICNumber: {
    $: {
      ASICNumberType: string;
    };
    $text: string;
  };
  GST: {
    $: {
      status: string;
      GSTStatusFromDate: string;
    };
  };
  OtherEntity?: Array<{
    NonIndividualName: {
      NonIndividualNameText: string;
      $: {
        type: string;
      };
    };
  }>;
  $: {
    recordLastUpdatedDate: string;
    replaced: string;
  };
}

// CSV Record Types
export interface CSVRecord {
  abn: string;
  entity_name: string;
  state: string;
  postcode: string;
  status: string;
  effective_from: string;
  entity_type: string;
  record_updated: string;
}

// Database Record Types
export interface DatabaseRecord extends CSVRecord {
  id?: number;
  created_at: string;
}

// Configuration Types
export interface SupabaseConfig {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
}

// Upload Progress Types
export interface UploadProgress {
  totalRecords: number;
  uploadedRecords: number;
  currentBatch: number;
  totalBatches: number;
}

// Error Types
export interface ProcessingError {
  message: string;
  code?: string;
  details?: any;
}
