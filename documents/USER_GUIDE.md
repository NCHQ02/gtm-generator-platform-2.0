# User Guide

**GTM JSON Generator - Complete User Guide**

Welcome to GTM JSON Generator! This guide will help you get started and make the most of our AI-powered GTM configuration tool.

---

## 📋 Table of Contents

- [Getting Started](#getting-started)
- [Account Types](#account-types)
- [Step-by-Step Workflow](#step-by-step-workflow)
- [Features Guide](#features-guide)
- [AI Features](#ai-features)
- [Best Practices](#best-practices)
- [FAQ](#faq)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Getting Started

### Creating Your Account

1. Navigate to the application URL
2. Click **"Sign Up"** on the login page
3. Enter your email and password
4. You'll start with a **Trial account** (5 free builds)

### First Login

After creating your account:

1. You'll be redirected to the **Home** page
2. Take a quick tour of the interface
3. Read the **Guide** section for tips
4. Start with the sample template (recommended)

---

## 👤 Account Types

### Trial (Free)

```
✓ 5 builds total (lifetime limit)
✓ Up to 100 rows per file
✓ 10 AI calls per day
✓ 7-day build history
✓ Basic features
```

**Perfect for:** Testing the tool, small projects

### Professional (Contact Admin)

```
✓ Unlimited builds
✓ Unlimited rows
✓ 100 AI calls per day
✓ 1-year build history
✓ All features
✓ Email support
```

**Perfect for:** Marketing teams, regular users

### Enterprise (Contact Admin)

```
✓ Everything in Professional
✓ Unlimited AI calls
✓ Unlimited history
✓ Custom integrations
✓ Priority support
✓ Team training
```

**Perfect for:** Agencies, large organizations

---

## 📝 Step-by-Step Workflow

### Step 1: Upload Your Tracking Plan

#### Option A: Excel File

1. **Navigate to** `/connect` (or click "Connect" in sidebar)
2. **Prepare your Excel file** with three sheets:
   - `Config`: Container configuration
   - `Variables`: GTM variables
   - `TrackingPlan`: Event tracking details
3. **Drag & drop** or click to upload

**Excel Template Structure:**

**Config Sheet:**
| Key | Value |
|-----|-------|
| Account ID | 1234567 |
| Container ID | GTM-XXXXXX |
| Container Name | My Website |
| Public ID | GTM-XXXXXX |

**Variables Sheet:**
| Name | Type | Value |
|------|------|-------|
| GA4 Measurement ID | constant | G-XXXXXXXXXX |
| Debug Mode | constant | false |

**TrackingPlan Sheet:**
| eventNameGa4 | tagName | triggerName | event | eventCategory | ... |
|--------------|---------|-------------|-------|---------------|-----|
| page_view | GA4 - Page View | Page View | page_view | engagement | ... |
| button_click | GA4 - Button Click | Button Click | click | engagement | ... |

#### Option B: Google Sheets (Coming Soon)

1. Click **"Connect Google Sheets"**
2. Authorize access
3. Select your sheet
4. Import data

### Step 2: Map Columns

After upload, you'll see the **Mapping** interface.

#### Option A: AI Auto-Mapping (Recommended)

1. Click **"AI Auto-Map"** button
2. Wait for AI to analyze your data (~5 seconds)
3. Review suggested mappings
4. Adjust if needed

#### Option B: Manual Mapping

1. For each column in your sheet, select the corresponding GTM field
2. Common mappings:
   - `eventNameGa4` → Event Name (GA4)
   - `tagName` → Tag Name
   - `triggerName` → Trigger Name
   - `event` → Event Name (dataLayer)
   - `eventCategory` → Event Category
   - `eventAction` → Event Action
   - `eventLabel` → Event Label

### Step 3: Edit & Validate

1. **Navigate to** `/workspace` (Studio view)
2. **Review each row** in your tracking plan
3. **Validation indicators:**
   - ✅ Green = Valid row
   - ⚠️ Yellow = Warning (review recommended)
   - ❌ Red = Error (must fix)

#### Editing Rows

- **Click any cell** to edit
- **Toggle rows** on/off with checkbox
- **Bulk actions**: Select multiple rows
- **Add variables**: Use the Variables tab

#### Validation Errors

Common errors and fixes:

| Error                    | Fix                             |
| ------------------------ | ------------------------------- |
| "Missing required field" | Fill in the highlighted field   |
| "Invalid event name"     | Use lowercase, underscores only |
| "Duplicate tag name"     | Make tag names unique           |
| "Invalid trigger type"   | Choose from dropdown            |

### Step 4: AI Features (Optional)

#### AI Audit

1. Click **"AI Audit"** button
2. AI will analyze your tracking plan for:
   - Naming convention issues
   - Missing parameters
   - Best practice violations
3. Review suggestions
4. Apply fixes

#### AI Code Generator

1. Select an event row
2. Click **"Generate Code"**
3. Get implementation snippet for developers:
   ```javascript
   // dataLayer push
   dataLayer.push({
     event: "button_click",
     eventCategory: "engagement",
     eventAction: "click",
     eventLabel: "signup_button",
   });
   ```

### Step 5: Generate GTM JSON

1. **Click "Generate"** button (top right)
2. Preview the GTM JSON structure
3. **Check the summary:**
   - Number of tags
   - Number of triggers
   - Number of variables
   - Skipped rows (errors)
4. **Download** the file

### Step 6: Import to GTM

1. **Open Google Tag Manager**
2. **Go to Admin** → **Import Container**
3. **Upload** the downloaded JSON file
4. **Choose import option:**
   - Merge (recommended for updates)
   - Overwrite (clean slate)
5. **Preview** changes
6. **Publish** when ready

---

## 🎨 Features Guide

### Home View

**Dashboard showing:**

- Quick stats (builds, AI usage)
- Recent activity
- Quick actions
- System status

### Connect View

**Upload and connect data sources:**

- Excel file upload
- Google Sheets (coming soon)
- File validation
- Source management

### Workspace (Studio)

**Main editing interface:**

- **Table View**: Edit rows inline
- **Column Filters**: Filter by validation status
- **Search**: Find specific events
- **Bulk Actions**: Toggle multiple rows
- **Variables Tab**: Manage GTM variables
- **Config Tab**: Edit container settings

**Keyboard Shortcuts:**

- `Ctrl/Cmd + S` - Save changes
- `Ctrl/Cmd + F` - Search
- `Esc` - Close modal
- `Enter` - Confirm action

### History View

**Build history management:**

- View all generated builds
- Download previous versions
- Compare versions (coming soon)
- Share builds publicly
- Delete old builds

**Sharing a Build:**

1. Click **"Share"** icon on any build
2. Get public URL
3. Anyone with link can download
4. No expiration (unless deleted)

### AI Hub

**AI features and settings:**

- Choose AI model (Flash vs Pro)
- Set language (EN/VI)
- Enable/disable AI capabilities
- View AI usage stats
- API key management

**AI Models:**

- **Gemini 2.5 Flash**: Faster, good for most tasks
- **Gemini 3 Pro**: More accurate, complex queries

### Settings

**Customize your experience:**

#### Cloud Sync

- **On**: Sync across devices in real-time
- **Off**: Local only (faster, private)

#### API Key

- Use your own Gemini API key (optional)
- Default: Shared pool (subject to limits)

#### Preferences

- Language: English or Vietnamese
- Notifications: On/Off
- Auto-save: Enabled/Disabled

#### Danger Zone

- **Reset Workspace**: Clear all data
- **Wipe Cloud Data**: Delete from cloud
- **Download Backup**: Export all data

---

## 🤖 AI Features

### AI Auto-Mapping

**What it does:**
Analyzes your sheet columns and suggests GTM field mappings.

**How to use:**

1. Upload file
2. Click "AI Auto-Map"
3. Review and adjust

**Tips:**

- Works best with descriptive column names
- May need manual adjustment for custom fields
- More accurate with existing GTM container context

### AI Audit

**What it does:**
Reviews your tracking plan for errors and best practices.

**Checks for:**

- ✅ Naming conventions (snake_case)
- ✅ Required parameters
- ✅ Duplicate names
- ✅ Invalid characters
- ✅ GA4 best practices

**How to use:**

1. In Workspace view
2. Click "AI Audit" button
3. Review suggestions
4. Fix issues

### AI Code Generator

**What it does:**
Generates dataLayer push code for developers.

**Outputs:**

- JavaScript code snippets
- GTM custom HTML tags
- Implementation instructions

**How to use:**

1. Select an event row
2. Click "Generate Code"
3. Copy snippet
4. Share with developers

### AI Chat Assistant (Coming Soon)

**What it will do:**

- Answer GTM questions
- Help with configuration
- Troubleshoot issues
- Provide recommendations

---

## 💡 Best Practices

### Tracking Plan Design

1. **Consistent Naming**

   ```
   ✅ page_view, button_click, form_submit
   ❌ PageView, button-click, FormSubmit
   ```

2. **Descriptive Event Names**

   ```
   ✅ checkout_completed, product_added_to_cart
   ❌ event1, event2, click
   ```

3. **Use Event Categories**

   ```
   - engagement: For interactions
   - ecommerce: For purchases
   - video: For media
   - form: For form submissions
   ```

4. **Document Your Events**
   - Add comments in Excel
   - Use descriptive tag names
   - Include expected values

### GTM Configuration

1. **Test Before Publishing**

   - Use GTM Preview mode
   - Test all triggers
   - Verify data in GA4 DebugView

2. **Version Everything**

   - Add version notes in GTM
   - Keep history of changes
   - Tag versions in this tool

3. **Organize Containers**
   - Use folders for tags/triggers
   - Consistent naming
   - Group related items

### File Management

1. **Keep Templates**

   - Save your tracking plan template
   - Reuse for similar projects
   - Version control in Git

2. **Regular Backups**
   - Download builds regularly
   - Export workspace data
   - Keep Excel sources

### AI Usage

1. **Verify AI Suggestions**

   - Always review AI mappings
   - Test AI-generated code
   - Don't trust blindly

2. **Provide Context**
   - Use descriptive sheet names
   - Add column headers
   - Include existing GTM when possible

---

## ❓ FAQ

### General

**Q: Is my data secure?**
A: Yes. Data is encrypted in transit and at rest. We use Firebase's enterprise-grade security.

**Q: Can I use this offline?**
A: Partially. The app works offline after first load, but AI features and cloud sync require internet.

**Q: Can multiple people work on the same tracking plan?**
A: Currently no. Team workspaces are planned for Enterprise tier.

### Account & Billing

**Q: How do I upgrade from Trial?**
A: Contact your administrator. They will upgrade your account manually.

**Q: What happens when I hit the quota?**
A: You'll see a notification and won't be able to create more builds until upgraded.

**Q: Can I get a refund?**
A: Contact support for billing issues.

### Technical

**Q: What file formats are supported?**
A: Currently Excel (.xlsx). Google Sheets support coming soon.

**Q: What's the maximum file size?**
A:

- Trial: 5 MB, 100 rows
- Professional: 50 MB, 1000 rows
- Enterprise: Unlimited

**Q: Can I import existing GTM containers?**
A: Yes! Upload your GTM JSON export in Connect view.

**Q: Does this replace GTM?**
A: No. This tool generates GTM configurations. You still need GTM to deploy.

### AI Features

**Q: Which AI model should I use?**
A:

- Gemini Flash: Fast, good for most tasks
- Gemini Pro: More accurate, complex scenarios

**Q: Can I use my own API key?**
A: Yes. Add it in Settings → AI Hub.

**Q: What if AI makes a mistake?**
A: Always review AI suggestions. You can edit everything manually.

---

## 🔧 Troubleshooting

See detailed troubleshooting guide: [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

### Quick Fixes

**Upload fails:**

- Check file format (.xlsx only)
- Ensure file has required sheets
- Try a smaller file

**Validation errors:**

- Read error message carefully
- Check field requirements
- Verify naming conventions

**AI not working:**

- Check internet connection
- Verify AI Hub settings
- Check quota limits
- Try different AI model

**Sync issues:**

- Disable/enable cloud sync
- Refresh page
- Check internet connection
- Clear browser cache

---

## 📞 Getting Help

### Self-Help Resources

1. Read this User Guide
2. Check [Troubleshooting](./TROUBLESHOOTING.md)
3. View [FAQ](#faq) above
4. Watch tutorial videos (coming soon)

### Contact Support

- **Email**: support@gtmgenerator.com
- **Response Time**: 24-48 hours (Pro tier and above)
- **Include**:
  - Your account email
  - Screenshot of issue
  - Steps to reproduce

### Feature Requests

- Submit via GitHub Issues
- Or email: hello@gtmgenerator.com

---

## 🎓 Learning Resources

### GTM Learning

- [Google Tag Manager Academy](https://analytics.google.com/analytics/academy/)
- [GTM Fundamentals](https://www.simoahava.com/gtm-fundamentals/)

### GA4 Learning

- [GA4 Documentation](https://support.google.com/analytics/answer/10089681)
- [GA4 Event Best Practices](https://support.google.com/analytics/answer/9322688)

### Our Blog (Coming Soon)

- Best practices
- Case studies
- Tips & tricks
- Video tutorials

---

**Last Updated:** 2025-12-26  
**Version:** 1.0

_Happy tracking! 🚀_
