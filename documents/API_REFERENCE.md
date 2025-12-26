# API Reference

**GTM JSON Generator - Developer API Documentation**

Technical reference for developers working on or integrating with the GTM JSON Generator.

---

## 📋 Table of Contents

- [Core Services](#core-services)
- [State Management](#state-management)
- [Type Definitions](#type-definitions)
- [Utility Functions](#utility-functions)
- [Hooks](#hooks)
- [Component APIs](#component-apis)

---

## 🔧 Core Services

### Firebase Service

**Location:** `services/firebase.ts`

```typescript
import { firebaseConfig, auth, firestore } from "./services/firebase";

// Configuration
const firebaseConfig: {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

// Auth instance
const auth: Auth;

// Firestore instance
const firestore: Firestore;
```

### Storage Service

**Location:** `services/storage.ts`

```typescript
import { storageService } from './services/storage';

// Load project from storage
await storageService.loadProject(): Promise<ProjectState>

// Save project to storage
await storageService.saveProject(state: ProjectState): Promise<void>

// Subscribe to real-time updates
const unsubscribe = storageService.subscribeToProject(
  (newState: ProjectState) => void
): Unsubscribe | null

// Add build to history
await storageService.addBuildLog(log: BuildLog): Promise<void>

// Update specific fields
await storageService.updateData(data: ParsedData): Promise<void>
await storageService.updateApiKey(key: string | null): Promise<void>
await storageService.updateAiConfig(config: AiConfig): Promise<void>

// Cloud sync
await storageService.forceCloudSave(state: ProjectState): Promise<void>
await storageService.forceCloudFetch(): Promise<ProjectState | null>

// Create public share
const shareId = await storageService.createPublicShare(
  jsonContent: string,
  fileName: string,
  sourceInfo?: { sourceType, sourceUrl, sourceName }
): Promise<string>

// Get public share
const share = await storageService.getPublicShare(
  shareId: string
): Promise<ShareData | null>

// Clear data
 storageService.clearLocal(): void
await storageService.clearCloud(): Promise<void>
```

### AI Service

**Location:** `services/ai.ts`

```typescript
import { aiService } from './services/ai';

// Generate column mapping
const mapping = await aiService.generateMapping(
  schema: SheetSchema,
  existingContainer?: ExistingContainerSummary,
  language?: 'en' | 'vi'
): Promise<MappingResult>

// Audit tracking plan
const auditResult = await aiService.auditTrackingPlan(
  trackingPlan: TrackingRow[],
  config: ConfigMap,
  language?: 'en' | 'vi'
): Promise<AuditResult>

// Generate code snippet
const code = await aiService.generateCode(
  event: TrackingRow,
  context?: 'web' | 'mobile',
  language?: 'en' | 'vi'
): Promise<CodeSnippet>

// Chat with AI
const response = await aiService.chat(
  messages: Message[],
  context?: any
): Promise<string>

// Configure AI
aiService.setApiKey(key: string): void
aiService.setModel(model: string): void
aiService.setLanguage(language: 'en' | 'vi'): void
```

### Excel Service

**Location:** `services/excelService.ts`

```typescript
import { excelService } from './services/excelService';

// Parse Excel file
const data = await excelService.parse(
  file: File
): Promise<ParsedData>

// Parse individual sheets
const config = excelService.parseConfigSheet(sheet: WorkSheet): ConfigMap
const variables = excelService.parseVariablesSheet(sheet: WorkSheet): VariableRow[]
const tracking = excelService.parseTrackingSheet(sheet: WorkSheet): TrackingRow[]

// Extract schema
const schema = excelService.extractSchema(
  file: File
): Promise<SheetSchema>
```

### Database Service

**Location:** `services/db.ts`

```typescript
import { db } from './services/db';

// User operations
await db.createUserProfile(user: User, role: UserRole): Promise<void>
const profile = await db.getUserProfile(uid: string): Promise<UserProfile | null>
await db.updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void>

// Usage tracking
await db.incrementUsage(uid: string, field: string): Promise<void>

// Admin operations
const users = await db.getAllUsers(): Promise<UserProfile[]>
await db.banUser(uid: string): Promise<void>
await db.unbanUser(uid: string): Promise<void>
```

---

## 🗂️ State Management

### Zustand Store

**Location:** `lib/store.ts`

```typescript
import { useAppStore } from "./lib/store";

// In component
const {
  project,
  loadProject,
  setProjectData,
  // ... all store methods
} = useAppStore();

// Outside component
import { useAppStore } from "./lib/store";
const state = useAppStore.getState();
const { project } = state;
```

### Project Slice

**Location:** `lib/slices/projectSlice.ts`

```typescript
interface ProjectSlice {
  project: ProjectState;

  // Lifecycle
  loadProject: () => Promise<void>;
  unloadProject: () => void;

  // Data management
  setProjectData: (data: ParsedData, source: DataSource) => void;
  setExistingContainer: (container: ExistingContainerSummary) => void;

  // Editing
  updateRow: (id: string, field: string, value: any) => void;
  toggleRow: (id: string) => void;
  bulkToggleRows: (ids: string[], isActive: boolean) => void;
  updateVariable: (index: number, field: string, value: any) => void;
  addVariable: () => void;
  removeVariable: (index: number) => void;
  updateConfig: (key: string, value: string) => void;

  // Build management
  commitBuild: (log: BuildLog) => void;

  // Settings
  setApiKey: (key: string) => void;
  toggleCloudSync: (enabled: boolean) => void;
  setAiConfig: (config: AiConfig) => void;
  incrementAiUsage: (type: "mapping" | "audit" | "code") => void;

  // Cloud sync
  pushToCloud: () => void;
  pullFromCloud: () => void;

  // Reset
  resetWorkspace: () => void;
  wipeCloudData: () => void;
  importProjectState: (state: ProjectState) => void;
}
```

### UI Slice

**Location:** `lib/slices/uiSlice.ts`

```typescript
interface UISlice {
  activeView: View;
  searchQuery: string;

  setActiveView: (view: View) => void;
  setSearchQuery: (query: string) => void;
}
```

---

## 📐 Type Definitions

**Location:** `lib/types.ts`

### Core Data Types

```typescript
// Configuration mapping
interface ConfigMap {
  [key: string]: string;
}

// Variable definition
interface VariableRow {
  name: string;
  type: string;
  value: string;
}

// Tracking row
interface TrackingRow {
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

// Enhanced row with metadata
interface EnhancedTrackingRow extends TrackingRow {
  id: string;
  isValid: boolean;
  issues: ValidationIssue[];
  errors: string[];
  isActive: boolean;
}

// Parsed data structure
interface ParsedData {
  config: ConfigMap;
  variables: VariableRow[];
  trackingPlan: EnhancedTrackingRow[];
}
```

### User Types

```typescript
type UserRole = "admin" | "user" | "trial";

interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  isBanned: boolean;
  createdAt: string;
  limits: {
    maxProjects: number; // -1 = unlimited
  };
  usage: {
    projectsCount: number;
  };
}
```

### Project Types

```typescript
interface DataSource {
  id: string;
  type: "excel" | "google-sheet" | "ai-scan";
  name: string;
  url?: string;
  uploadedAt: string;
  parsedSchema?: SheetSchema;
}

interface BuildLog {
  id: string;
  timestamp: string;
  version: string;
  status: "success" | "error" | "failed";
  fileName: string;
  sourceId?: string;
  sourceType?: string;
  sourceUrl?: string;
  sourceName?: string;
  stats: {
    tags: number;
    triggers: number;
    variables: number;
    skipped: number;
  };
  jsonSnapshot: string;
  errors?: string[];
  shareId?: string;
}

interface ProjectState {
  isCloudSyncEnabled: boolean;
  apiKey?: string | null;
  aiConfig: AiConfig;
  aiStats: AiStats;
  source: DataSource | null;
  existingContainer: ExistingContainerSummary | null;
  currentData: ParsedData | null;
  buildHistory: BuildLog[];
}
```

### GTM Types

```typescript
interface GtmParameter {
  type:
    | "TEMPLATE"
    | "BOOLEAN"
    | "INTEGER"
    | "TAG_REFERENCE"
    | "TRIGGER_REFERENCE";
  key: string;
  value: string;
}

interface GtmVariable {
  accountId: string;
  containerId: string;
  variableId?: string;
  name: string;
  type: string;
  parameter?: GtmParameter[];
}

interface GtmTrigger {
  accountId: string;
  containerId: string;
  triggerId: string;
  name: string;
  type: "CUSTOM_EVENT" | "PAGEVIEW";
  customEventFilter?: GtmFilter[];
  filter?: GtmFilter[];
}

interface GtmTag {
  accountId: string;
  containerId: string;
  tagId: string;
  name: string;
  type: string;
  parameter: GtmParameter[];
  firingTriggerId: string[];
  tagFiringOption?: "ONCE_PER_EVENT" | "ONCE_PER_LOAD";
}

interface GtmExport {
  exportFormatVersion: number;
  exportTime: string;
  containerVersion: GtmContainerVersion;
}
```

---

## 🛠️ Utility Functions

### Generators

**Location:** `lib/generators.ts`

```typescript
import { generateGTM } from './lib/generators';

const result = generateGTM(
  config: ConfigMap,
  variables: VariableRow[],
  trackingPlan: EnhancedTrackingRow[]
): ProcessorResult
```

### Validators

**Location:** `lib/validators.ts`

```typescript
import { validators } from './lib/validators';

// Validate single row
const validatedRow = validators.validateRow(
  row: TrackingRow,
  config: ConfigMap
): EnhancedTrackingRow

// Validate tracking plan
const { valid, invalid } = validators.validateTrackingPlan(
  rows: TrackingRow[],
  config: ConfigMap
): { valid: EnhancedTrackingRow[], invalid: EnhancedTrackingRow[] }

// Specific validators
const isValid = validators.isValidEventName(name: string): boolean
const isValid = validators.isValidTagName(name: string): boolean
const issues = validators.checkRequiredFields(row: TrackingRow): ValidationIssue[]
```

### Processor

**Location:** `lib/processor.ts`

```typescript
import { processTrackingPlan } from './lib/processor';

const result = processTrackingPlan(
  data: ParsedData
): ProcessorResult

// Result structure
interface ProcessorResult {
  success: boolean;
  fileName: string;
  version: string;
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
```

---

## 🪝 Hooks

### useAuth

**Location:** `contexts/AuthContext.tsx`

```typescript
import { useAuth } from "./contexts/AuthContext";

const {
  currentUser, // Firebase User | null
  userProfile, // UserProfile | null
  loading, // boolean
  signIn, // (email, password) => Promise<void>
  signOut, // () => Promise<void>
  signUp, // (email, password) => Promise<void>
} = useAuth();
```

### useToast

**Location:** `lib/toast.ts`

```typescript
import { useToast } from "./lib/toast";

const { addToast } = useToast();

addToast({
  type: "success" | "error" | "warning" | "info",
  title: string,
  message: string,
  duration: number, // milliseconds, default 5000
});
```

---

## 🎨 Component APIs

### Key Component Props

**ConnectView:**

```typescript
// No props (uses store)
<ConnectView />
```

**StudioStep:**

```typescript
// No props (uses store)
<StudioStep />
```

**PreviewStep:**

```typescript
// No props (uses store)
<PreviewStep />
```

**AdminView:**

```typescript
// No props (requires admin role)
<AdminView />
```

---

## 🔐 Authentication Flow

```typescript
// Sign in
const { signIn } = useAuth();
await signIn("user@example.com", "password");

// Check auth state
const { currentUser } = useAuth();
if (currentUser) {
  // User is authenticated
}

// Get user profile
const { userProfile } = useAuth();
console.log(userProfile.role); // 'trial' | 'user' | 'admin'

// Sign out
const { signOut } = useAuth();
await signOut();
```

---

## 🌐 External API Endpoints

### Gemini AI API

```typescript
// Endpoint
POST https://generativelanguage.googleapis.com/v1/models/{model}:generateContent

// Headers
Content-Type: application/json
x-goog-api-key: YOUR_API_KEY

// Request Body
{
  "contents": [{
    "parts": [{
      "text": "Your prompt here"
    }]
  }],
  "generationConfig": {
    "temperature": 0.7,
    "maxOutputTokens": 2048
  }
}
```

### Firebase APIs

Handled automatically by Firebase SDK. See [Firebase Documentation](https://firebase.google.com/docs).

---

## 📚 Code Examples

### Complete Workflow Example

```typescript
import { useAppStore } from "./lib/store";
import { excelService } from "./services/excelService";
import { processTrackingPlan } from "./lib/processor";

async function completeWorkflow(file: File) {
  const store = useAppStore.getState();

  // 1. Parse file
  const data = await excelService.parse(file);

  // 2. Set project data
  store.setProjectData(data, {
    id: crypto.randomUUID(),
    type: "excel",
    name: file.name,
    uploadedAt: new Date().toISOString(),
  });

  // 3. Validate
  const validated = validators.validateTrackingPlan(
    data.trackingPlan,
    data.config
  );

  // 4. Generate GTM JSON
  const result = processTrackingPlan({
    ...data,
    trackingPlan: validated.valid,
  });

  // 5. Save build
  if (result.success && result.json) {
    const log: BuildLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      version: result.version,
      status: "success",
      fileName: result.fileName,
      stats: result.stats,
      jsonSnapshot: JSON.stringify(result.json),
    };

    store.commitBuild(log);
  }

  return result;
}
```

---

**Last Updated:** 2025-12-26  
**Version:** 1.0

_For API questions: developers@gtmgenerator.com_
