# Architecture Documentation

**GTM JSON Generator - Technical Architecture**

Version: 1.0  
Last Updated: 2025-12-26

---

## 📋 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Data Flow](#data-flow)
- [State Management](#state-management)
- [Authentication & Authorization](#authentication--authorization)
- [Database Schema](#database-schema)
- [AI Integration](#ai-integration)
- [File Processing Pipeline](#file-processing-pipeline)
- [Security Considerations](#security-considerations)
- [Performance Optimizations](#performance-optimizations)
- [Scalability](#scalability)

---

## 🎯 Overview

GTM JSON Generator is a **client-heavy Single Page Application (SPA)** built with React and TypeScript, leveraging Firebase for backend services and Google Gemini AI for intelligent features.

### Architecture Principles

1. **Separation of Concerns**: Clear boundaries between UI, business logic, and data layers
2. **Type Safety**: Comprehensive TypeScript coverage for reliability
3. **Offline-First**: Local storage with cloud sync for reliability
4. **Real-time Sync**: Firestore listeners for multi-device synchronization
5. **Stateless Components**: Maximum reusability and testability
6. **Progressive Enhancement**: Core features work without AI

---

## 🏗️ System Architecture

```mermaid
graph TB
    User[User Browser]

    subgraph "Frontend - React SPA"
        UI[React Components]
        Store[Zustand Store]
        Services[Services Layer]
    end

    subgraph "Firebase Backend"
        Auth[Firebase Auth]
        DB[(Firestore)]
        Storage[Cloud Storage]
    end

    subgraph "External APIs"
        Gemini[Google Gemini AI]
    end

    User --> UI
    UI --> Store
    Store --> Services
    Services --> Auth
    Services --> DB
    Services --> Storage
    Services --> Gemini

    DB -.Real-time.-> Services
    Services --> Store
    Store --> UI
```

### Technology Stack

**Frontend:**

- React 18.3.1 (UI Framework)
- TypeScript 5.8.2 (Type System)
- Vite 6.2.0 (Build Tool)
- Zustand 4.5.2 (State Management)
- React Router DOM 6.30.2 (Routing)
- Framer Motion 11.0.8 (Animations)

**Backend:**

- Firebase Authentication (User Management)
- Cloud Firestore (NoSQL Database)
- Firebase Cloud Storage (File Storage - if used)

**External Services:**

- Google Gemini AI (AI Features)

---

## 🎨 Frontend Architecture

### Component Hierarchy

```
App
├── AuthProvider (Context)
├── BrowserRouter
│   └── Routes
│       ├── Public Routes
│       │   ├── /login → LoginView
│       │   ├── /banned → BannedView
│       │   └── /share → SharedDownloadView
│       │
│       └── Protected Routes (with AppLayout)
│           ├── / → HomeView
│           ├── /connect → ConnectView
│           ├── /workspace → StudioStep (requires data)
│           ├── /result → PreviewStep (requires data)
│           ├── /history → HistoryView
│           ├── /ai-hub → AiHubView
│           ├── /settings → SettingsView
│           ├── /guide → GuideView
│           └── /admin → AdminView (requires admin role)
│
└── ToastContainer (Global notifications)
```

### Route Guards

```typescript
// ProtectedRoute: Requires authentication
const ProtectedRoute = ({ children }) => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading || (currentUser && !isHydrated)) {
    return <LoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (userProfile?.isBanned) {
    return <Navigate to="/banned" />;
  }

  return <>{children}</>;
};

// DataRequiredRoute: Requires project data
const DataRequiredRoute = ({ children }) => {
  const { project } = useAppStore();

  if (!project.currentData) {
    return <Navigate to="/connect" />;
  }

  return <>{children}</>;
};

// AdminRoute: Requires admin role
const AdminRoute = ({ children }) => {
  const { userProfile } = useAuth();

  if (userProfile?.role !== "admin") {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};
```

### Component Organization

```
components/
├── ai/                 # AI-specific components
│   └── ChatInterface.tsx
├── layout/             # Layout components
│   └── Sidebar.tsx
├── steps/              # Workflow step components
│   ├── StudioStep.tsx
│   ├── MappingStep.tsx
│   ├── EditStep.tsx
│   └── PreviewStep.tsx
├── ui/                 # Reusable UI primitives
│   ├── Button.tsx
│   ├── Modal.tsx
│   ├── Toast.tsx
│   └── Card.tsx
├── views/              # Page-level views
│   ├── HomeView.tsx
│   ├── ConnectView.tsx
│   ├── HistoryView.tsx
│   ├── AiHubView.tsx
│   ├── SettingsView.tsx
│   ├── GuideView.tsx
│   ├── AdminView.tsx
│   ├── LoginView.tsx
│   ├── BannedView.tsx
│   └── SharedDownloadView.tsx
└── visualizer/         # Data visualization
    └── TableVisualizer.tsx
```

---

## 🔧 Backend Architecture

### Firebase Services

#### 1. Authentication

```typescript
// Supported providers
- Email/Password
- Google OAuth (planned)
```

**Auth Flow:**

```mermaid
sequenceDiagram
    User->>LoginView: Enter credentials
    LoginView->>Firebase Auth: signInWithEmailAndPassword()
    Firebase Auth-->>LoginView: User credential
    LoginView->>Firestore: Fetch user profile
    Firestore-->>LoginView: UserProfile document
    LoginView->>AuthContext: Set currentUser & userProfile
    AuthContext->>App: Trigger re-render
    App->>ProtectedRoute: Check authentication
    ProtectedRoute->>HomeView: Render
```

#### 2. Firestore Database

**Collections Structure:**

```
firestore/
├── users/{uid}                     # User profiles
│   └── workspaces/{workspaceId}   # User workspaces (project state)
│
└── public_shares/{shareId}        # Public shared configurations
```

**Security Rules:**

```javascript
// User can read/write own data OR admin can access any
match /users/{userId} {
  allow read, write: if request.auth.uid == userId || isAdmin();

  match /workspaces/{workspaceId} {
    allow read, write: if request.auth.uid == userId || isAdmin();
  }
}

// Anyone can read public shares, only authenticated users can create
match /public_shares/{shareId} {
  allow read: if true;
  allow create: if request.auth != null &&
                   request.resource.data.uid == request.auth.uid;
  allow delete: if isAdmin();
}
```

---

## 📊 Data Flow

### Complete User Flow

```mermaid
graph LR
    A[Upload File] --> B[Parse Data]
    B --> C[Validate Data]
    C --> D[Map Columns]
    D --> E{AI Assist?}
    E -->|Yes| F[AI Mapping]
    E -->|No| G[Manual Mapping]
    F --> H[Edit Plan]
    G --> H
    H --> I[Validate Plan]
    I --> J[Generate GTM JSON]
    J --> K[Save to History]
    K --> L[Download File]
    L --> M{Share?}
    M -->|Yes| N[Create Public Link]
    M -->|No| O[Done]
```

### Data Processing Pipeline

```typescript
// 1. File Upload
File → excelService.parse() → SheetSchema

// 2. Column Mapping
SheetSchema + UserMapping → ParsedData

// 3. Validation
ParsedData → validators.validate() → EnhancedTrackingRow[]

// 4. GTM Generation
EnhancedTrackingRow[] → generators.generate() → GtmExport

// 5. Persistence
GtmExport → storage.addBuildLog() → Firestore + LocalStorage
```

---

## 🗂️ State Management

### Zustand Store Architecture

```typescript
// Global store composed of slices
interface AppStore {
  // Project Slice
  project: ProjectState;
  loadProject: () => Promise<void>;
  setProjectData: (data: ParsedData, source: DataSource) => void;
  commitBuild: (log: BuildLog) => void;
  // ... more project actions

  // UI Slice
  activeView: View;
  searchQuery: string;
  setActiveView: (view: View) => void;
  // ... more UI actions

  // History Slice
  historyView: HistoryEntry[];
  // ... history actions

  // Hydration
  isHydrated: boolean;
}
```

### State Persistence

**Strategy: Hybrid (LocalStorage + Firestore)**

```typescript
// On app load
1. Check authentication status
2. If authenticated && not banned:
   - Load from LocalStorage (instant)
   - Fetch from Firestore (authoritative)
   - Merge and resolve conflicts
   - Set isHydrated = true
3. If not authenticated:
   - Clear all state
   - Redirect to /login

// On state change
1. Update Zustand store (instant UI update)
2. Save to LocalStorage (offline persistence)
3. If cloud sync enabled:
   - Debounce 500ms
   - Save to Firestore (cloud backup)
```

### State Synchronization

```typescript
// Real-time subscription to Firestore
useEffect(() => {
  if (currentUser && isHydrated && cloudSyncEnabled) {
    const unsubscribe = storageService.subscribeToProject((newState) => {
      // Merge remote changes with local state
      useAppStore.setState({ project: newState });

      // Notify user of sync
      addToast({
        type: "info",
        title: "Workspace Synced",
        message: "Data received from cloud.",
      });
    });

    return () => unsubscribe();
  }
}, [currentUser, isHydrated, cloudSyncEnabled]);
```

---

## 🔐 Authentication & Authorization

### Role-Based Access Control (RBAC)

```typescript
type UserRole = "admin" | "user" | "trial";

interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  isBanned: boolean;
  limits: {
    maxProjects: number; // -1 = unlimited, 5 = trial
  };
  usage: {
    projectsCount: number;
  };
}
```

### Permission Matrix

| Action           | Trial        | User           | Admin |
| ---------------- | ------------ | -------------- | ----- |
| Read own data    | ✅           | ✅             | ✅    |
| Write own data   | ✅           | ✅             | ✅    |
| Create builds    | ✅ (5 max)   | ✅ (unlimited) | ✅    |
| AI features      | ✅ (limited) | ✅             | ✅    |
| Read admin panel | ❌           | ❌             | ✅    |
| Create users     | ❌           | ❌             | ✅    |
| Ban users        | ❌           | ❌             | ✅    |
| Read all users   | ❌           | ❌             | ✅    |

### Authentication Context

```typescript
// AuthContext provides
{
  currentUser: User | null,           // Firebase User object
  userProfile: UserProfile | null,    // Our custom profile
  loading: boolean,                   // Auth state loading
  signIn: (email, password) => Promise<void>,
  signOut: () => Promise<void>,
  // ... more auth methods
}
```

---

## 💾 Database Schema

### User Profile Document

```typescript
// Collection: users/{uid}
{
  uid: string,                    // Firebase UID (PK)
  email: string,                  // User email
  displayName?: string,           // Optional display name
  role: "admin" | "user" | "trial",
  isBanned: boolean,              // Soft ban flag
  createdAt: string,              // ISO timestamp
  limits: {
    maxProjects: number           // -1 = unlimited
  },
  usage: {
    projectsCount: number         // Current build count
  }
}
```

### Workspace Document

```typescript
// Collection: users/{uid}/workspaces/{workspaceId}
// Usually workspaceId = "default"
{
  isCloudSyncEnabled: boolean,
  apiKey?: string | null,         // User's Gemini API key (encrypted)
  aiConfig: {
    model: "gemini-2.5-flash" | "gemini-3-pro-preview",
    language: "en" | "vi",
    capabilities: {
      mapping: boolean,
      audit: boolean,
      code: boolean
    }
  },
  aiStats: {
    totalRequests: number,
    mappingsGenerated: number,
    auditsPerformed: number,
    codeSnippetsGenerated: number,
    lastUsed?: string
  },
  source: DataSource | null,
  existingContainer: ExistingContainerSummary | null,
  currentData: ParsedData | null,
  buildHistory: BuildLog[]
}
```

### Public Share Document

```typescript
// Collection: public_shares/{shareId}
{
  shareId: string,                // Random UUID (PK)
  uid: string,                    // Creator's UID
  createdAt: string,              // ISO timestamp
  fileName: string,               // Original file name
  jsonSnapshot: string,           // Stringified GTM JSON
  sourceType?: string,            // "excel" | "google-sheet"
  sourceUrl?: string,             // Optional source URL
  sourceName?: string,            // Original source name
  downloadCount?: number          // Track popularity
}
```

---

## 🤖 AI Integration

### Google Gemini AI Service

**Architecture:**

```typescript
// services/ai.ts

class GeminiService {
  private apiKey: string;
  private model: string;

  async generateMapping(schema, existingGTM?): Promise<Mapping>;
  async auditTrackingPlan(data): Promise<AuditResult>;
  async generateCode(event): Promise<CodeSnippet>;
  async chatWithAI(messages, context): Promise<string>;
}
```

**API Flow:**

```mermaid
sequenceDiagram
    User->>UI: Click "AI Auto-Map"
    UI->>AiService: generateMapping(schema)
    AiService->>Gemini API: POST with prompt
    Gemini API-->>AiService: Suggested mapping
    AiService->>Store: Update mapping
    Store->>UI: Re-render with mapping
    UI-->>User: Show mapped columns
```

**Prompt Engineering:**

```typescript
// Example: Mapping prompt
const mappingPrompt = `
You are a Google Tag Manager expert. Given this data schema:
${JSON.stringify(schema)}

And this existing GTM container (if any):
${existingGTM ? JSON.stringify(existingGTM) : "None"}

Please suggest a mapping from the data columns to GTM structure:
- eventNameGa4 → GA4 Event Name
- tagName → Tag Name
- triggerName → Trigger Name
- event → Event Name (dataLayer)
...

Return ONLY valid JSON.
`;
```

---

## 📁 File Processing Pipeline

### Excel File Processing

```mermaid
graph TD
    A[User uploads .xlsx file] --> B[Read file as ArrayBuffer]
    B --> C[Parse with XLSX library]
    C --> D[Extract sheets]
    D --> E{Validate structure}
    E -->|Invalid| F[Show error]
    E -->|Valid| G[Parse Config sheet]
    G --> H[Parse Variables sheet]
    H --> I[Parse TrackingPlan sheet]
    I --> J[Create ParsedData object]
    J --> K[Validate rows]
    K --> L[Set project data]
```

### Processing Logic

```typescript
// services/excelService.ts

export const excelService = {
  async parse(file: File): Promise<ParsedData> {
    // 1. Read file
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);

    // 2. Extract sheets
    const configSheet = workbook.Sheets["Config"];
    const variablesSheet = workbook.Sheets["Variables"];
    const trackingSheet = workbook.Sheets["TrackingPlan"];

    // 3. Parse config
    const config = parseConfigSheet(configSheet);

    // 4. Parse variables
    const variables = parseVariablesSheet(variablesSheet);

    // 5. Parse tracking plan
    const trackingPlan = parseTrackingPlanSheet(trackingSheet);

    // 6. Validate each row
    const enhancedRows = trackingPlan.map((row) =>
      validators.validateRow(row, config)
    );

    return { config, variables, trackingPlan: enhancedRows };
  },
};
```

---

## 🔒 Security Considerations

### Client-Side Security

1. **API Key Storage**

   ```typescript
   // ⚠️ CURRENT: Stored in Zustand + Firestore (visible to client)
   // ✅ RECOMMENDED: Move to backend proxy
   ```

2. **XSS Prevention**

   ```typescript
   // React automatic escaping
   // DOMPurify for user-generated content (if needed)
   ```

3. **CSRF Protection**
   ```typescript
   // Firebase handles CSRF tokens automatically
   ```

### Firestore Security

```javascript
function isAdmin() {
  return request.auth != null &&
         exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}

function isOwner(userId) {
  return request.auth.uid == userId;
}

function isBanned() {
  return exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isBanned == true;
}
```

### Input Validation

```typescript
// All user inputs validated on client
// Re-validated in Firestore rules
// Sanitized before rendering
```

---

## ⚡ Performance Optimizations

### Current Optimizations

1. **Code Splitting**: (Planned - use React.lazy)
2. **Memoization**: React.memo for expensive components
3. **Debouncing**: 500ms debounce on cloud sync
4. **Lazy Loading**: Images and large components
5. **Virtual Scrolling**: (Planned - for large tables)

### Bundle Size

```bash
# Current (estimated)
- Vendor bundle: ~800KB (React, Firebase, xlsx)
- App bundle: ~200KB
- Total: ~1MB (before gzip)

# After optimization (target)
- Vendor bundle: ~500KB (code split)
- App bundle: ~150KB (tree shaking)
- Total: ~650KB
```

### Performance Metrics (Target)

- **Time to Interactive**: < 3s
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1

---

## 📈 Scalability

### Current Capacity

```
Users: ~100 concurrent (Firebase free tier)
Firestore: 50K reads/day, 20K writes/day (free)
Storage: 1GB (free)
Authentication: Unlimited (Firebase)
```

### Scaling Strategy

**Phase 1: 0-100 users** ✅

- Current architecture sufficient
- Firebase free tier

**Phase 2: 100-1,000 users**

- Upgrade to Firebase Blaze plan
- Add Redis caching layer
- Implement pagination
- Add CDN for static assets

**Phase 3: 1,000-10,000 users**

- Move AI to backend proxy (cost control)
- Implement rate limiting
- Add monitoring (Datadog/Sentry)
- Database indexing optimization
- Consider microservices

**Phase 4: 10,000+ users**

- Multi-region deployment
- Dedicated backend (Node.js/Express)
- Load balancer
- Dedicated database
- Auto-scaling infrastructure

---

## 🔧 Development Workflow

### Local Development

```bash
npm run dev          # Start Vite dev server (port 5173)
npm run build        # Production build
npm run preview      # Preview production build
```

### Environment Setup

```env
# .env.local
VITE_FIREBASE_API_KEY=xxx
VITE_FIREBASE_AUTH_DOMAIN=xxx
VITE_FIREBASE_PROJECT_ID=xxx
VITE_FIREBASE_STORAGE_BUCKET=xxx
VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
VITE_FIREBASE_APP_ID=xxx
GEMINI_API_KEY=xxx  # Users can override in settings
```

---

## 📝 Technical Decisions & Trade-offs

### Why Firebase?

**Pros:**

- ✅ Fast prototyping
- ✅ Built-in authentication
- ✅ Real-time sync
- ✅ Generous free tier
- ✅ Scalable (pay-as-you-grow)

**Cons:**

- ⚠️ Vendor lock-in
- ⚠️ Complex pricing at scale
- ⚠️ Limited query flexibility

### Why Zustand over Redux?

**Pros:**

- ✅ Smaller bundle size
- ✅ Less boilerplate
- ✅ TypeScript-first
- ✅ Easier to learn

**Cons:**

- ⚠️ Less ecosystem
- ⚠️ Fewer dev tools

### Why Vite over Create React App?

**Pros:**

- ✅ 10-100x faster HMR
- ✅ Smaller bundle
- ✅ Better dev experience
- ✅ Native ESM

**Cons:**

- ⚠️ Newer tool (less mature)

---

**Document Version:** 1.0  
**Last Updated:** 2025-12-26  
**Maintained by:** Development Team
