# Troubleshooting Guide

**GTM JSON Generator - Common Issues and Solutions**

Quick reference for diagnosing and fixing common problems.

---

## 📋 Quick Links

- [Login & Authentication Issues](#login--authentication-issues)
- [File Upload Problems](#file-upload-problems)
- [Mapping & Validation Errors](#mapping--validation-errors)
- [GTM Generation Failures](#gtm-generation-failures)
- [AI Feature Issues](#ai-feature-issues)
- [Cloud Sync Problems](#cloud-sync-problems)
- [Performance Issues](#performance-issues)
- [Browser Compatibility](#browser-compatibility)

---

## 🔐 Login & Authentication Issues

### Cannot Login - "Invalid credentials"

**Symptoms:**

- Error message: "Invalid email or password"
- Login fails with correct credentials

**Possible Causes:**

1. Wrong email or password
2. Account banned
3. Firebase authentication issue

**Solutions:**

```
✅ Double-check email (no spaces, correct domain)
✅ Try password reset
✅ Check with admin if account is banned
✅ Try in incognito mode (cache issue)
✅ Clear browser cookies
```

**Prevention:**

- Use password manager
- Enable "Remember me" carefully
- Keep credentials secure

---

### "Session Expired" - Logged out unexpectedly

**Symptoms:**

- Redirected to login page while working
- "Please sign in again" message

**Possible Causes:**

1. Firebase session timeout (default: 1 hour inactivity)
2. Account banned by admin
3. Token expired
4. Multi-device logout

**Solutions:**

```
✅ Simply log in again
✅ Enable "Keep me logged in"
✅ Check if admin banned your account
✅ Close other browser tabs/windows
```

**Prevention:**

- Save work frequently
- Enable cloud sync
- Don't work across multiple devices simultaneously

---

### Cannot Create Account

**Symptoms:**

- Sign-up fails
- "Email already in use" error

**Possible Causes:**

1. Email already registered
2. Weak password (< 6 characters)
3. Invalid email format

**Solutions:**

```
✅ Try different email address
✅ Use stronger password (min 6 chars)
✅ Check email format (valid@domain.com)
✅ Contact admin for manual account creation
```

---

## 📁 File Upload Problems

### "Invalid File Format"

**Symptoms:**

- Upload rejected
- "Only .xlsx files supported" error

**Possible Causes:**

1. Wrong file format (.xls, .csv, .numbers)
2. File corrupted
3. File too large

**Solutions:**

```
✅ Convert to .xlsx format in Excel/Google Sheets
✅ Don't use old .xls format
✅ Check file isn't corrupted (re-download/re-save)
✅ Compress if over quota limit
```

**File Format Guide:**

```
✅ SUPPORTED:    .xlsx (Excel 2007+)
❌ NOT SUPPORTED: .xls (Excel 97-2003)
❌ NOT SUPPORTED: .csv
❌ NOT SUPPORTED: .numbers (Mac)
❌ NOT SUPPORTED: .ods (OpenOffice)
```

---

### "Required Sheet Missing"

**Symptoms:**

- "Config sheet not found" error
- Upload fails after file selection

**Possible Causes:**

1. Excel file missing required sheets
2. Sheet names incorrect (case-sensitive)
3. Sheets hidden or deleted

**Solutions:**

```
✅ Ensure these sheets exist:
   - Config
   - Variables
   - TrackingPlan
✅ Check exact spelling (case-sensitive)
✅ Unhide sheets if hidden
✅ Use provided template
```

**Required Sheets:**

```
Config       → Container configuration
Variables    → GTM variables
TrackingPlan → Event tracking details
```

---

### "File Too Large"

**Symptoms:**

- Upload rejected
- Size exceeded error

**Quota Limits:**

```
Trial: 5 MB max
User:  50 MB max
Admin: Unlimited
```

**Solutions:**

```
✅ Remove unnecessary columns
✅ Delete old/unused rows
✅ Remove images/formatting
✅ Split into multiple files
✅ Upgrade account for higher limits
```

**Compression Tips:**

```
1. Save as .xlsx (not .xls)
2. Remove cell formatting
3. Delete empty rows/columns
4. Remove embedded objects
5. Use "Save As" to rebuild file
```

---

## 🗺️ Mapping & Validation Errors

### "Missing Required Field: EventName"

**Symptoms:**

- Red validation error on rows
- Cannot generate GTM JSON

**Cause:**
Empty or missing eventNameGa4 column

**Solution:**

```
✅ Fill in eventNameGa4 for all rows
✅ Use valid GA4 event names:
   - Lowercase only
   - Underscores allowed
   - No spaces or special characters

Examples:
  ✅ page_view
  ✅ button_click
  ✅ form_submit
  ❌ Page View (spaces)
  ❌ button-click (hyphens)
  ❌ FormSubmit (uppercase)
```

---

### "Duplicate Tag Name"

**Symptoms:**

- Warning or error on multiple rows
- Some tags might not generate

**Cause:**
Multiple rows have identical tagName values

**Solution:**

```
✅ Make tag names unique:
   - GA4 - Page View
   - GA4 - Button Click - Homepage
   - GA4 - Form Submit - Contact

✅ Add identifiers:
   - [Page type]
   - [Location]
   - [Purpose]
```

---

### AI Mapping Suggestions Don't Make Sense

**Symptoms:**

- AI maps wrong columns
- Suggested mappings look incorrect

**Possible Causes:**

1. Unclear column names
2. Non-standard structure
3. AI misinterpreted context
4. No existing GTM container provided

**Solutions:**

```
✅ Use descriptive column names:
   ❌ "col1", "data", "item"
   ✅ "event_name", "tag_name", "trigger"

✅ Provide existing GTM container for context
✅ Try different AI model (Flash vs Pro)
✅ Manually adjust mappings
✅ Add column headers in Excel
```

---

## ⚙️ GTM Generation Failures

### "Generation Failed - No Valid Rows"

**Symptoms:**

- Generate button works but no JSON created
- Error: "No valid rows to process"

**Cause:**
All rows have validation errors or are toggled off

**Solutions:**

```
✅ Fix validation errors (red rows)
✅ Toggle rows ON (checkboxes)
✅ Ensure at least 1 valid row
✅ Check required fields filled
```

---

### Generated JSON Fails to Import in GTM

**Symptoms:**

- GTM rejects import
- "Invalid container format" in GTM

**Possible Causes:**

1. Account ID mismatch
2. Container ID incorrect
3. Corrupted JSON (browser issue)

**Solutions:**

```
✅ Verify Config sheet:
   - Account ID matches GTM
   - Container ID correct format (GTM-XXXXXX)

✅ Re-download JSON (don't copy-paste)
✅ Check JSON is valid (use JSONLint.com)
✅ Try "Merge" instead of "Overwrite" in GTM
```

---

### Missing Variables in Generated Container

**Symptoms:**

- Tags import but variables missing
- Reference errors in GTM

**Cause:**
Variables sheet not properly filled or parsed

**Solutions:**

```
✅ Check Variables sheet has data
✅ Ensure column headers correct:
   - Name
   - Type
   - Value

✅ Use standard GTM variable types:
   - constant
   - dataLayer Variable
   - Custom JavaScript
```

---

## 🤖 AI Feature Issues

### "AI Quota Exceeded"

**Symptoms:**

- AI features disabled/greyed out
- "Daily limit reached" message

**Quota Limits:**

```
Trial: 10 calls/day
User:  100 calls/day
Admin: Unlimited
```

**Solutions:**

```
✅ Wait until midnight UTC (reset time)
✅ Upgrade account for more calls
✅ Use AI sparingly
✅ Manual mapping as fallback
```

**Check Quota:**

```
Settings → AI Hub → View usage stats
```

---

### AI Not Responding / Hanging

**Symptoms:**

- AI button stuck on loading
- No response after 30+ seconds
- "Request timeout" error

**Possible Causes:**

1. Network issue
2. Gemini API down
3. Rate limiting
4. Invalid API key

**Solutions:**

```
✅ Check internet connection
✅ Refresh page and retry
✅ Try different AI model
✅ Check Gemini API status
✅ Verify API key in Settings
```

**Retry Steps:**

```
1. Wait 10 seconds
2. Refresh page (F5)
3. Try again with smaller dataset
4. If persists, try manual mode
```

---

### "API Key Invalid"

**Symptoms:**

- AI features fail with error
- "Invalid API key" message

**Solutions:**

```
✅ Go to Settings → AI Hub
✅ Check API key format:
   - Should start with "AIza..."
   - 39 characters long
   - No spaces or line breaks

✅ Generate new key at:
   https://aistudio.google.com/app/apikey

✅ Remove and re-add key
✅ Try default (shared) key if available
```

---

## ☁️ Cloud Sync Problems

### "Sync Failed - Permission Denied"

**Symptoms:**

- Cloud sync toggle won't enable
- "Firestore permission denied" error

**Possible Causes:**

1. Not logged in
2. Account banned
3. Firestore rules misconfigured

**Solutions:**

```
✅ Verify logged in (check top-right corner)
✅ Contact admin if account banned
✅ Try logout + login again
✅ Check browser console for details
```

---

### Data Not Syncing Across Devices

**Symptoms:**

- Changes on Device A not visible on Device B
- Workspace different on different devices

**Possible Causes:**

1. Cloud sync disabled
2. Network offline
3. Different accounts
4. Sync delay (normal)

**Solutions:**

```
✅ Enable cloud sync on both devices
   Settings → Enable Cloud Sync

✅ Check same account logged in
✅ Wait 5-10 seconds for sync
✅ Manually trigger sync:
   Settings → Push to Cloud
```

**Force Sync:**

```
1. Device A: Push to Cloud
2. Wait 5 seconds
3. Device B: Pull from Cloud
4. Refresh page
```

---

### "Conflict: Local and Cloud Data Different"

**Symptoms:**

- Warning about data conflict
- Asked to choose version

**Cause:**
Edited on two devices while offline

**Solutions:**

```
✅ Choose newer version (check timestamps)
✅ Export older version as backup first
✅ Merge manually if needed
✅ Enable cloud sync to prevent future conflicts
```

**Prevention:**

- Always enable cloud sync
- Don't work offline on multiple devices
- Let sync complete before switching devices

---

## 🐌 Performance Issues

### App Slow / Laggy

**Symptoms:**

- UI responds slowly
- Typing has delay
- Animations choppy

**Possible Causes:**

1. Large tracking plan (1000+ rows)
2. Too many browser tabs
3. Low device memory
4. Browser extensions interfering

**Solutions:**

```
✅ Close unused browser tabs
✅ Disable browser extensions temporarily
✅ Clear browser cache:
   Settings → Privacy → Clear Cache

✅ Restart browser
✅ Use smaller batches (split tracking plan)
✅ Upgrade device RAM if possible
```

**Performance Tips:**

```
- Use Chrome/Edge (best performance)
- Close other applications
- Work in batches < 500 rows
- Disable cloud sync while editing (re-enable after)
```

---

### Page Won't Load / White Screen

**Symptoms:**

- Blank white page
- Infinite loading
- No UI visible

**Solutions:**

```
✅ Hard refresh: Ctrl+Shift+R (Win) / Cmd+Shift+R (Mac)
✅ Clear browser cache completely
✅ Try incognito/private mode
✅ Different browser (Chrome, Edge, Firefox)
✅ Check browser console (F12) for errors
```

**If Console Shows Errors:**

```
1. Screenshot the error
2. Report to support with details
3. Try older browser version temporarily
```

---

## 🌐 Browser Compatibility

### Supported Browsers

```
✅ Google Chrome 90+
✅ Microsoft Edge 90+
✅ Firefox 88+
✅ Safari 14+ (Mac only)
```

### Known Issues

| Browser | Issue              | Workaround                     |
| ------- | ------------------ | ------------------------------ |
| Safari  | Slow file upload   | Use Chrome temporarily         |
| Firefox | Animation glitches | Disable animations in settings |
| IE 11   | Not supported      | Use Chrome/Edge                |
| Mobile  | Blocked by design  | Use desktop only               |

---

## 🔧 Browser-Specific Fixes

### Chrome/Edge

**CORS Errors:**

```
✅ Disable strict site isolation (advanced)
✅ Allow third-party cookies for app domain
✅ Check firewall not blocking Firebase
```

### Firefox

**LocalStorage Issues:**

```
✅ about:config → dom.storage.enabled = true
✅ Clear site data for app
✅ Disable tracking protection for app domain
```

### Safari

**Cookie Problems:**

```
✅ Safari → Preferences → Privacy
✅ Uncheck "Prevent cross-site tracking"
✅ Allow all cookies (for app domain)
```

---

## 📞 Getting Additional Help

### Before Contacting Support

**Gather This Info:**

1. ✅ Your account email
2. ✅ Browser name & version
3. ✅ Operating system
4. ✅ Screenshot of error
5. ✅ Steps to reproduce
6. ✅ Browser console errors (F12)

### Contact Channels

**Self-Help:**

- Read [User Guide](./USER_GUIDE.md)
- Check [FAQ](./USER_GUIDE.md#faq)
- Search GitHub issues

**Get Support:**

- **Email**: support@gtmgenerator.com
- **Response Time**: 24-48 hours (Pro tier)
- **Include**: All info from "Before Contacting" above

**Report Bugs:**

- GitHub Issues (preferred)
- Email with detailed reproduction steps

---

## 🔍 Diagnostic Tools

### Browser Console

**How to Open:**

```
Windows/Linux: F12 or Ctrl+Shift+I
Mac: Cmd+Option+I
```

**What to Look For:**

- Red errors (copy full message)
- Network tab → Failed requests (red)
- Console tab → JavaScript errors

### Network Tab

**Check if APIs Working:**

```
1. Open DevTools (F12)
2. Go to Network tab
3. Perform action (upload, AI map, etc.)
4. Look for failed requests (red)
5. Click failed request → Preview tab
6. Screenshot error response
```

### localStorage Inspector

**Check Saved Data:**

```
1. F12 → Application tab
2. Storage → Local Storage
3. Find app domain
4. Check "gtm_project" key exists
5. Verify data not corrupted
```

---

## 🆘 Emergency Procedures

### Complete Data Loss

**If all data disappeared:**

```
1. DON'T PANIC - check cloud first
2. Settings → Pull from Cloud
3. If fails, check with admin (if workspace shared)
4. Check browser LocalStorage (F12)
5. Contact support with timeline of events
```

### App Completely Broken

**Nuclear option (reset everything):**

```
⚠️ WARNING: This deletes ALL local data

1. Backup first if possible:
   Settings → Download Workspace Backup

2. Clear all site data:
   F12 → Application → Clear site data

3. Hard refresh: Ctrl+Shift+R
4. Login again
5. Pull from Cloud if enabled
```

---

**Last Updated:** 2025-12-26  
**Version:** 1.0

_Still stuck? Email: support@gtmgenerator.com_
