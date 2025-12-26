# Quota System Documentation

**GTM JSON Generator - Quota & Limits System**

Complete documentation of the quota and limits system for user tiers.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Quota Types](#quota-types)
- [User Tiers](#user-tiers)
- [Quota Enforcement](#quota-enforcement)
- [Implementation Details](#implementation-details)
- [Upgrading & Down

grading](#upgrading--downgrading)

- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

The quota system controls resource usage across different user tiers. It ensures fair usage, prevents abuse, and provides upgrade incentives.

### Design Principles

1. **Fair Usage**: Free tier for testing, paid tiers for production
2. **Transparent**: Users always know their limits
3. **Graceful Degradation**: Warnings before hard limits
4. **Upgrade Paths**: Clear value proposition for upgrades

---

## 📊 Quota Types

### 1. Build Quota

**What it controls:** Number of GTM JSON files generated

| Tier  | Limit     | Period   | Scope             |
| ----- | --------- | -------- | ----------------- |
| Trial | 5         | Lifetime | Total builds ever |
| User  | Unlimited | N/A      | No limit          |
| Admin | Unlimited | N/A      | No limit          |

**Enforcement:**

- ⚠️ **Current**: Database field exists, not enforced in UI
- ✅ **Planned**: Block build button when quota reached

**Warning Levels:**

- 80% (4/5 for trial): "2 builds remaining"
- 100% (5/5): "Quota exceeded. Contact admin to upgrade."

### 2. AI Call Quota

**What it controls:** AI feature usage per day

| Tier  | Limit     | Period | Features                 |
| ----- | --------- | ------ | ------------------------ |
| Trial | 10        | Daily  | Mapping, Audit, Code Gen |
| User  | 100       | Daily  | All AI features          |
| Admin | Unlimited | N/A    | All AI features          |

**Enforcement:**

- ❌ **Current**: Not implemented
- ✅ **Planned**: Rate limiting + daily reset

**Resets:** Daily at midnight UTC

### 3. File Size Quota

**What it controls:** Maximum upload file size

| Tier  | Limit     | Note                 |
| ----- | --------- | -------------------- |
| Trial | 5 MB      | Prevents abuse       |
| User  | 50 MB     | Standard Excel files |
| Admin | Unlimited | No restrictions      |

**Enforcement:**

- ❌ **Current**: Not implemented
- ✅ **Planned**: Check before upload

### 4. Row Count Quota

**What it controls:** Maximum rows per tracking plan

| Tier  | Limit     | Note                   |
| ----- | --------- | ---------------------- |
| Trial | 100       | Test scenarios         |
| User  | 1,000     | Complex tracking plans |
| Admin | Unlimited | No restrictions        |

**Enforcement:**

- ❌ **Current**: Not implemented
- ✅ **Planned**: Validate after parsing

### 5. History Retention

**What it controls:** How long build history is kept

| Tier  | Retention | Auto-delete  |
| ----- | --------- | ------------ |
| Trial | 7 days    | After 7 days |
| User  | 365 days  | After 1 year |
| Admin | Forever   | Never        |

**Enforcement:**

- ❌ **Current**: Not implemented
- ✅ **Planned**: Cron job cleanup

---

## 👤 User Tiers

### Trial Tier

**Purpose:** Test the product before committing

**Limits:**

```json
{
  "limits": {
    "maxProjects": 5,
    "maxAiCallsPerDay": 10,
    "maxFileSizeMB": 5,
    "maxRows": 100,
    "historyRetentionDays": 7
  }
}
```

**Best For:**

- Evaluating the tool
- Small one-time projects
- Learning GTM configurationsHow **Upgrade When:**
- Need more than 5 builds
- Working on production tracking plans
- Require ongoing support

### User (Professional) Tier

**Purpose:** Production use for marketing teams

**Limits:**

```json
{
  "limits": {
    "maxProjects": -1, // Unlimited
    "maxAiCallsPerDay": 100,
    "maxFileSizeMB": 50,
    "maxRows": 1000,
    "historyRetentionDays": 365
  }
}
```

**Best For:**

- Regular GTM configuration work
- Marketing teams
- Analytics engineers
- Agencies (1-5 clients)

**Upgrade When:**

- Need more AI calls (heavy AI usage)
- Managing 5+ clients
- Require priority support

### Admin Tier

**Purpose:** System administration + unlimited usage

**Limits:**

```json
{
  "limits": {
    "maxProjects": -1,
    "maxAiCallsPerDay": -1,
    "maxFileSizeMB": -1,
    "maxRows": -1,
    "historyRetentionDays": -1
  }
}
```

**Best For:**

- System administrators
- Enterprise power users
- Agencies (5+ clients)
- Custom integration needs

---

## ⚙️ Quota Enforcement

### Current Implementation

**Database Structure:**

```typescript
// Firestore: users/{uid}
interface UserProfile {
  uid: string;
  email: string;
  role: "trial" | "user" | "admin";
  limits: {
    maxProjects: number; // -1 = unlimited
  };
  usage: {
    projectsCount: number; // Current usage
  };
}
```

**Enforcement Status:**

| Quota             | Database | Backend | Frontend | Status                    |
| ----------------- | -------- | ------- | -------- | ------------------------- |
| Build Count       | ✅       | ❌      | ❌       | **Defined, not enforced** |
| AI Calls          | ❌       | ❌      | ❌       | **Not implemented**       |
| File Size         | ❌       | ❌      | ❌       | **Not implemented**       |
| Row Count         | ❌       | ❌      | ❌       | **Not implemented**       |
| History Retention | ❌       | ❌      | ❌       | **Not implemented**       |

### Planned Enforcement Points

#### 1. Build Generation

```typescript
// Location: lib/slices/projectSlice.ts → commitBuild()

commitBuild: (log: BuildLog) => {
  const { userProfile } = useAuth.getState();

  // ✅ CHECK QUOTA
  if (userProfile.limits.maxProjects !== -1 &&
      userProfile.usage.projectsCount >= userProfile.limits.maxProjects) {
    addToast({
      type: 'error',
      title: 'Quota Exceeded',
      message: 'You've reached your build limit. Contact admin to upgrade.'
    });
    return; // ❌ BLOCK
  }

  // ✅ PROCEED WITH BUILD
  // ...

  // ✅ INCREMENT USAGE
  storageService.incrementUserUsage();
}
```

#### 2. AI Features

```typescript
// Location: services/ai.ts → All AI functions

async function checkAiQuota(userProfile: UserProfile): Promise<boolean> {
  const limits = {
    trial: 10,
    user: 100,
    admin: -1,
  };

  const limit = limits[userProfile.role];
  if (limit === -1) return true;

  const today = new Date().toISOString().split("T")[0];
  const callsToday = userProfile.usage.aiCallsToday?.[today] || 0;

  if (callsToday >= limit) {
    throw new Error(`Daily AI quota exceeded (${limit} calls/day)`);
  }

  return true;
}
```

#### 3. File Upload

```typescript
// Location: components/views/ConnectView.tsx

const handleFileUpload = async (file: File) => {
  const LIMITS = {
    trial: { maxMB: 5, maxRows: 100 },
    user: { maxMB: 50, maxRows: 1000 },
    admin: { maxMB: -1, maxRows: -1 },
  };

  const userLimit = LIMITS[userProfile.role];

  // CHECK FILE SIZE
  const sizeMB = file.size / (1024 * 1024);
  if (userLimit.maxMB !== -1 && sizeMB > userLimit.maxMB) {
    addToast({
      type: "error",
      title: "File Too Large",
      message: `Your plan allows files up to ${userLimit.maxMB}MB`,
    });
    return;
  }

  // Parse...
  const data = await excelService.parse(file);

  // CHECK ROW COUNT
  if (
    userLimit.maxRows !== -1 &&
    data.trackingPlan.length > userLimit.maxRows
  ) {
    addToast({
      type: "error",
      title: "Too Many Rows",
      message: `Your plan allows up to ${userLimit.maxRows} rows`,
    });
    return;
  }

  // Proceed...
};
```

#### 4. Build History Cleanup

```typescript
// Location: Firebase Cloud Function or cron job

async function cleanupOldBuilds() {
  const users = await firestore.collection("users").get();

  for (const userDoc of users.docs) {
    const userProfile = userDoc.data() as UserProfile;
    const retentionDays = getRetentionDays(userProfile.role);

    if (retentionDays === -1) continue; // Keep forever

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    // Get workspace
    const workspace = await userDoc.ref
      .collection("workspaces")
      .doc("default")
      .get();

    if (workspace.exists) {
      const state = workspace.data();
      const recentBuilds = state.buildHistory.filter(
        (build) => new Date(build.timestamp) > cutoffDate
      );

      // Update if changed
      if (recentBuilds.length !== state.buildHistory.length) {
        await workspace.ref.update({
          buildHistory: recentBuilds,
        });
      }
    }
  }
}

// Run daily
schedule.every("1 day").do(cleanupOldBuilds);
```

---

## 📈 Upgrading & Downgrading

### Upgrade Process

**Manual (Current):**

1. User contacts admin via email/chat
2. Admin verifies payment/agreement
3. Admin changes role in Admin Panel
4. User gets instant upgrade (next page refresh)

**Automated (Planned):**

1. User clicks "Upgrade" in app
2. Checkout page with payment
3. Webhook updates role automatically
4. Welcome email + onboarding

### Downgrade Process

**Scenarios:**

1. **User requests downgrade** (rare)
2. **Payment fails** (auto-downgrade)
3. **Abuse detected** (admin action)

**What happens:**

- Role changed to lower tier
- Existing data preserved
- Future actions limited to new quotas
- **No data deletion** (important!)

**Edge Cases:**

| Scenario                               | Handling                                |
| -------------------------------------- | --------------------------------------- |
| User → Trial with 10 existing builds   | Keep builds, block new ones             |
| 200 rows file when downgraded to Trial | Keep file, can't upload new large files |
| Build history > 7 days as Trial        | Keep existing, new cleanup rules apply  |

---

## 🎨 UI/UX Considerations

### Quota Display

**Header Widget:**

```
┌─────────────────────┐
│ Builds: 3/5        │
│ ████████░░ 60%     │
│ 2 remaining        │
└─────────────────────┘
```

**Settings Page:**

```
Your Plan: Trial
━━━━━━━━━━━━━━━━━━━━━

Builds
  3 / 5 used (60%)
  2 remaining

AI Calls Today
  7 / 10 used (70%)
  3 remaining

Storage
  2.3 MB / 5 MB (46%)

Contact admin to upgrade →
```

### Warning Messages

**80% Threshold:**

```
⚠️ You're approaching your quota limit
   4 of 5 builds used
   → Consider upgrading to continue
```

**100% Threshold:**

```
❌ Quota Exceeded
   You've used all 5 builds on your Trial plan.

   [Contact Admin to Upgrade]
```

**AI Daily Limit:**

```
❌ Daily AI Quota Reached
   You've used all 10 AI calls today.
   Resets at midnight UTC.

   Upgrade for 100 calls/day →
```

---

## 🔧 Troubleshooting

### User Sees Wrong Quota

**Symptoms:** UI shows different quota than expected

**Causes:**

1. **Cache**: Old data in LocalStorage
2. **Sync lag**: Firestore not updated yet
3. **Role change**: Not refreshed

**Solutions:**

1. Hard refresh page (Ctrl+Shift+R)
2. Logout and login again
3. Clear browser cache
4. Admin verify role in Firestore

### Can't Build Despite Having Quota

**Symptoms:** Button disabled or error despite quota available

**Causes:**

1. **Network offline**: Can't sync
2. **Firestore rules**: Permission denied
3. **JavaScript error**: Check console
4. **Wrong calculation**: Bug in quota check

**Solutions:**

1. Check internet connection
2. Verify Firestore rules allow write
3. Check browser console for errors
4. Contact development team

### Quota Not Incrementing

**Symptoms:** Build quota stays same after builds

**Causes:**

1. **Not implemented yet**: Enforcement pending
2. **Update failed**: Network/Firestore error
3. **Role is unlimited**: Admin/User tier

**Solutions:**

1. Wait for enforcement implementation
2. Check network tab for failed requests
3. Verify role (unlimited tiers don't count)

---

## 📊 Analytics & Monitoring

### Admin Metrics (Planned)

**Quota Utilization:**

- Average builds per trial user
- Percentage of users hitting quota
- Time to quota for new users
- Upgrade conversion rate

**AI Usage:**

- Daily AI calls per tier
- Most used AI features
- Peak usage times
- API costs

**Upgrade Triggers:**

- What quota drives upgrades?
- Time from trial to paid
- Quota vs. feature upgrades

---

## 🔮 Future Enhancements

### Rollover Quotas

```
Unused quota carries to next period
Example: Used 80/100 AI calls → +20 next month
Max rollover: 50%
```

### Burst Allowance

```
Temporary quota increase for special events
Example: Black Friday → +50% quota for 1 week
```

### Custom Quotas

```
Enterprise clients get custom limits
Example: 5000 AI calls/day, 10GB file uploads
```

### Usage Insights

```
Users see:
- Historical usage trends
- Quota utilization charts
- Upgrade recommendations
- Cost vs. value analysis
```

---

**Last Updated:** 2025-12-26  
**Version:** 1.0  
**Status:** Quotas defined, enforcement in progress

_For quota questions: quota-support@gtmgenerator.com_
