
// Input Data Types from the Sheets
export interface ConfigMap {
  [key: string]: string;
}

export interface VariableRow {
  name: string;
  type: string;
  value: string;
}

export interface TrackingRow {
  eventNameGa4: string;
  tagName: string;
  triggerName: string;
  event: string;
  eventLabel: string;
  eventCategory: string;
  eventAction: string;
  pagePath: string;
  [key: string]: any;
}

// UI-Specific Types

export type View = "home" | "connect" | "workspace" | "history" | "settings" | "result" | "ai-hub" | "guide" | "admin";

export type ValidationSeverity = "error" | "warning";

export interface ValidationIssue {
  column: string;
  message: string;
  severity: ValidationSeverity;
}

export interface RowMeta {
  id: string;
  isValid: boolean; // True if NO 'error' severity issues
  issues: ValidationIssue[]; // Detailed list of issues
  errors: string[]; // Deprecated, kept for backward compat temporarily, mapped from issues
  isActive: boolean;
}

export type EnhancedTrackingRow = TrackingRow & RowMeta;

export interface ParsedData {
  config: ConfigMap;
  variables: VariableRow[];
  trackingPlan: EnhancedTrackingRow[];
}

// --- NEW WORKSPACE TYPES ---

export type DataSourceType = "excel" | "google-sheet" | "ai-scan";

// SheetSchema as per README Section 4.2
export interface SheetInfo {
  sheetName: string;
  headers: string[];
  sampleRows: any[][];
}

export interface SheetSchema {
  sheets: SheetInfo[];
}

export interface DataSource {
  id: string;
  type: DataSourceType;
  name: string; // Filename or Title
  url?: string; // NEW: Specific URL for remote sources
  uploadedAt: string; // ISO date string
  parsedSchema?: SheetSchema;
}

export interface BuildLog {
  id: string;
  timestamp: string; // kept for backward compatibility
  generatedAt?: string; // ISO date string (GenerationLog field)
  version: string;
  status: "success" | "error" | "failed"; // 'failed' added for GenerationLog alignment
  fileName: string;
  sourceId?: string; // Required by GenerationLog (Section 4.4)

  // NEW: Snapshot of source info for sharing context
  sourceType?: DataSourceType;
  sourceUrl?: string;
  sourceName?: string;

  stats: {
    tags: number;
    triggers: number;
    variables: number;
    skipped: number;
  };
  generatedTags?: number; // GenerationLog field (can derive from stats.tags)
  skippedRows?: number; // GenerationLog field (can derive from stats.skipped)
  jsonSnapshot: string; // Stored stringified JSON
  errors?: string[]; // Made optional to match GenerationLog
  shareId?: string; // NEW: Stores the ID if this log has been shared publicly
}

export interface AiStats {
  totalRequests: number;
  mappingsGenerated: number;
  auditsPerformed: number;
  codeSnippetsGenerated: number;
  lastUsed?: string;
}

export interface AiConfig {
  model: "gemini-2.5-flash" | "gemini-3-pro-preview";
  language: "en" | "vi";
  capabilities: {
    mapping: boolean;
    audit: boolean;
    code: boolean;
  };
}

// NEW: User Management Types
export type UserRole = "admin" | "user" | "trial";

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  isBanned?: boolean; // NEW: Flag to mark account as suspended without deleting data
  createdAt: string;
  limits: {
    maxProjects: number; // -1 for infinite
  };
  usage: {
    projectsCount: number;
  };
}

// NEW: Summary of the uploaded existing GTM container
export interface ExistingContainerSummary {
  containerId: string;
  fileName: string;
  importedAt: string;
  tagNames: string[];
  triggerNames: string[];
  variableNames: string[];
}

export interface ProjectState {
  isCloudSyncEnabled: boolean; // NEW: Toggle for cloud sync
  apiKey?: string | null; // User provided Gemini API Key
  aiConfig: AiConfig; // NEW: AI Preferences
  aiStats: AiStats;
  source: DataSource | null;
  existingContainer: ExistingContainerSummary | null; // NEW: Existing GTM Context
  currentData: ParsedData | null;
  buildHistory: BuildLog[];
}

// --- GTM INTERNAL SCHEMA (UNCHANGED) ---

export interface GtmParameter {
  type:
    | "TEMPLATE"
    | "BOOLEAN"
    | "INTEGER"
    | "TAG_REFERENCE"
    | "TRIGGER_REFERENCE";
  key: string;
  value: string;
}

export interface GtmVariable {
  accountId: string;
  containerId: string;
  variableId?: string;
  name: string;
  type: string;
  parameter?: GtmParameter[];
}

export interface GtmFilter {
  type: "EQUALS" | "CONTAINS" | "CSS_SELECTOR";
  parameter: GtmParameter[];
}

export interface GtmTrigger {
  accountId: string;
  containerId: string;
  triggerId: string;
  name: string;
  type: "CUSTOM_EVENT" | "PAGEVIEW";
  customEventFilter?: GtmFilter[];
  filter?: GtmFilter[];
}

export interface GtmTag {
  accountId: string;
  containerId: string;
  tagId: string;
  name: string;
  type: string; // e.g., 'gaawe', 'gtagfe'
  parameter: GtmParameter[];
  firingTriggerId: string[];
  tagFiringOption?: "ONCE_PER_EVENT" | "ONCE_PER_LOAD";
}

export interface GtmContainerVersion {
  accountId: string;
  containerId: string;
  name: string;
  fingerprint: string;
  tagManagerUrl: string;
  container: {
    path: string;
    accountId: string;
    containerId: string;
    name: string;
    publicId: string;
    usageContext: string[];
    fingerprint: string;
    tagManagerUrl: string;
    features: Record<string, boolean>;
    tagIds: string[];
  };
  tag: GtmTag[];
  trigger: GtmTrigger[];
  variable: GtmVariable[];
  builtInVariable: GtmVariable[];
}

export interface GtmExport {
  exportFormatVersion: number;
  exportTime: string;
  containerVersion: GtmContainerVersion;
}

export interface ProcessorResult {
  success: boolean;
  fileName: string;
  version: string; // NEW: Ensures the version string in history matches the filename
  json: GtmExport | null;
  stats: {
    tags: number;
    triggers: number;
    variables: number;
    skipped: number;
  };
  errors: string[];
  logs: string[];
}

// --- CHAT TYPES ---

export interface Attachment {
  file: File;
  previewUrl: string;
  mimeType: string;
}

export enum MessageRole {
  USER = 'user',
  MODEL = 'model'
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number | string;
  attachments?: Attachment[];
}
