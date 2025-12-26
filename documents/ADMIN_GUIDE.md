# Admin Guide

**GTM JSON Generator - Administrator's Guide**

This guide is for administrators who manage users and configure the GTM JSON Generator system.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Accessing Admin Panel](#accessing-admin-panel)
- [User Management](#user-management)
- [Quota System](#quota-system)
- [Monitoring & Analytics](#monitoring--analytics)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

As an admin, you have full control over:

- ✅ User creation and management
- ✅ Role assignments (Trial/User/Admin)
- ✅ Account suspension (banning)
- ✅ Usage monitoring
- ✅ System configuration

---

## 🔐 Accessing Admin Panel

### Prerequisites

- Admin role assigned to your account
- Active authentication session

### Access Steps

1. **Log in** to your admin account
2. **Navigate** to `/admin` route
   - Or click **"Admin"** in the sidebar (if visible)
3. If you don't see the Admin option, verify your role is `admin`

### Security

- Admin panel is protected by route guards
- Only users with `role: "admin"` can access
- All actions are logged (coming soon)

---

## 👥 User Management

### Overview

The Admin Panel displays:

- **User Directory**: All registered users
- **Create User Form**: Add new users
- **User Statistics**: Usage and limits
- **Ban/Unban Controls**: Account suspension

### Creating a New User

1. **Fill in the form** (left panel):

   - **Email**: User's email address (required)
   - **Password**: Initial password (min 6 characters)
   - **Role**: Select tier (trial/user/admin)

2. **Click "Create Account"**

3. **What happens:**
   - Firebase creates authentication account
   - Firestore creates user profile document
   - Initial limits set based on role
   - User receives credentials (manual delivery)

**Default Limits by Role:**

```typescript
trial → maxProjects: 5
user  → maxProjects: -1 (unlimited)
admin → maxProjects: -1 (unlimited)
```

### Changing User Roles

1. **Find user** in the directory
2. **Use dropdown** in "Role" column
3. **Select new role**: trial, user, or admin
4. **Limits auto-adjust** based on new role

**Role Change Effects:**

| From → To    | Effect                                  |
| ------------ | --------------------------------------- |
| trial → user | Unlimited builds, keeps existing data   |
| user → trial | Limited to 5 builds, existing data kept |
| any → admin  | Full system access                      |
| admin → user | Loses admin access                      |

**⚠️ Important:**

- Cannot change own role (prevents accidental lockout)
- Role changes are immediate
- No confirmation dialog (careful!)

### Banning Users

**Soft Ban System:**

- User data preserved
- Account inaccessible to user
- Can be unbanned anytime
- No permanent deletion

**Ban Process:**

1. **Click ban icon** (🚫) next to user
2. **Review confirmation modal**:
   - Verify email address
   - Understand consequences
3. **Click "Confirm Ban"**

**What happens when banned:**

- ❌ User cannot log in
- ❌ Existing sessions terminated
- ❌ Data sync disabled
- ✅ Data preserved in Firestore
- ✅ Admin can still view data

**Unban Process:**

1. **Click unlock icon** 🔓 next to banned user
2. **Confirm unban action**
3. **User can log in immediately**

### Monitoring User Usage

**Directory Columns:**

| Column      | Description         |
| ----------- | ------------------- |
| **User**    | Email + UID         |
| **Role**    | Current tier        |
| **Status**  | Builds used / Limit |
| **Actions** | Ban/Unban button    |

**Usage Display:**

```
5 / 5     → Trial user at limit
23 / ∞    → Professional user
BANNED    → Suspended account
```

**Status Indicators:**

- ✅ **Green**: Under 80% quota
- ⚠️ **Yellow**: 80-99% quota
- 🔴 **Red**: At or over quota
- ⛔ **Banned**: Account suspended

---

## 📊 Quota System

### Overview

Quotas control resource usage per user tier. See [QUOTA_SYSTEM.md](./QUOTA_SYSTEM.md) for complete details.

### Current Quotas

**Trial Tier:**

```
- Builds: 5 (lifetime total)
- AI Calls: 10/day
- File Size: 5 MB max
- Rows: 100 max per file
- History: 7 days
```

**User Tier:**

```
- Builds: Unlimited
- AI Calls: 100/day
- File Size: 50 MB max
- Rows: 1000 max per file
- History: 365 days
```

**Admin Tier:**

```
- Builds: Unlimited
- AI Calls: Unlimited
- File Size: Unlimited
- Rows: Unlimited
- History: Forever
```

### Quota Enforcement

**Currently Enforced:** ⚠️ Partial

- ✅ User profiles have limits defined
- ❌ Not enforced in application logic yet

**Coming Soon:**

- Build quota checks before generation
- AI rate limiting
- File size validation
- Automatic quota warnings

### Manual Quota Adjustments

**Coming Soon:**

- Custom quota overrides
- Temporary quota increases
- Quota reset functionality

---

## 📈 Monitoring & Analytics

### User Directory

**Current Metrics:**

- Total users
- Users per role
- Banned users count
- Active users (coming soon)

**Refresh Data:**

- Click refresh icon ⟳ in directory header
- Auto-refresh every 30s (coming soon)

### Usage Analytics (Coming Soon)

**Planned Metrics:**

- Daily/Weekly/Monthly active users
- Builds per day
- AI calls per day
- Storage usage
- Error rates
- Feature adoption

### Activity Logs (Coming Soon)

**Planned Features:**

- User login history
- Build generation events
- Role changes
- Ban/unban actions
- Error tracking

---

## 💡 Best Practices

### User Onboarding

1. **Start as Trial**

   - New users should start as trial tier
   - Validate email before upgrading
   - Confirm user understands quotas

2. **Upgrade Process**

   - Verify payment/agreement first
   - Change role to `user`
   - Send welcome email (manual for now)
   - Provide onboarding support

3. **Enterprise Clients**
   - Create as `user` role
   - Document custom agreements
   - Set up support channels
   - Schedule training if needed

### Security

1. **Protect Admin Credentials**

   - Use strong passwords
   - Enable 2FA (when available)
   - Never share admin account
   - Rotate passwords regularly

2. **Ban Policy**

   - Document reasons for bans
   - Review before permanent action
   - Communicate with user (if appropriate)
   - Set review dates for temp bans

3. **Audit Trail** (Set up when available)
   - Log all admin actions
   - Review logs weekly
   - Investigate anomalies
   - Export logs for compliance

### User Support

1. **Response Times**

   - Trial: 48-72 hours
   - Professional: 24-48 hours
   - Enterprise: Same day

2. **Escalation Path**

   - Simple questions → Email
   - Technical issues → Screenshot + logs
   - Urgent issues → Priority support

3. **Documentation**
   - Keep user emails template
   - Update FAQ based on support tickets
   - Create video tutorials for common tasks

### System Maintenance

1. **Regular Tasks**

   - Review user list weekly
   - Check for abuse patterns
   - Monitor quota usage
   - Update documentation

2. **Monthly Tasks**

   - Export user analytics
   - Review security logs
   - Update pricing if needed
   - Backup critical data

3. **Quarterly Tasks**
   - Audit user access
   - Review and update quotas
   - Analyze churn
   - Plan feature releases

---

## 🔧 Troubleshooting

### Cannot Access Admin Panel

**Symptoms:** Redirected to home page or see "Access Denied"

**Solutions:**

1. Verify your role:
   ```
   Check Firestore → users/{your-uid} → role
   Should be "admin"
   ```
2. If role is not admin:
   - Another admin must change it
   - Or update directly in Firestore (if you have access)
3. Clear browser cache and retry
4. Try incognito mode

### Cannot Create User

**Error: "Email already exists"**

- Email is already registered
- Try different email
- Or delete existing user first (if appropriate)

**Error: "Password too weak"**

- Minimum 6 characters required
- Try stronger password

**Error: "Permission denied"**

- Firestore rules may be misconfigured
- Verify you have admin role
- Check Firebase console for rules

### User Cannot Login After Creation

**Possible Causes:**

1. **isBanned flag set to true**

   - Check Firestore document
   - Unban if needed

2. **Firestore rules blocking**

   - Verify security rules
   - Check user profile exists

3. **Wrong credentials**
   - User using wrong password
   - Reset password in Firebase console

### Role Change Not Working

**Solutions:**

1. Refresh the page
2. Check Firestore directly to verify change
3. Ensure you're not changing your own role (blocked)
4. Check browser console for errors

### Ban/Unban Not Working

**Solutions:**

1. Wait 5 seconds and refresh
2. Check Firestore `isBanned` field
3. Verify user has existing profile
4. Try in incognito mode (cache issue)

---

## 📋 Admin Checklists

### Daily

```
□ Check for new user signups
□ Respond to support emails
□ Monitor quota usage for alerts
```

### Weekly

```
□ Review user directory for anomalies
□ Check for abusive patterns
□ Update FAQ based on support tickets
□ Backup critical data
```

### Monthly

```
□ Export user analytics
□ Review security logs (when available)
□ Update quotas if needed
□ Send newsletter/updates (if applicable)
```

### Quarterly

```
□ Audit all admin accounts
□ Review and revise user tiers
□ Analyze churn and retention
□ Plan roadmap updates
```

---

## 📞 Admin Support

### Internal Issues

- **Technical Problems**: Contact development team
- **Billing Questions**: Contact finance team
- **Security Incidents**: Immediate escalation

### Documentation

- [User Guide](./USER_GUIDE.md) - For reference when helping users
- [Quota System](./QUOTA_SYSTEM.md) - Detailed quota documentation
- [Troubleshooting](./TROUBLESHOOTING.md) - Common user issues

### Emergency Contacts

- **Development Team**: dev@gtmgenerator.com
- **Security Team**: security@gtmgenerator.com
- **On-Call**: [Phone number here]

---

## 🔮 Upcoming Admin Features

**Q1 2025:**

- [ ] Activity logs
- [ ] Usage analytics dashboard
- [ ] Bulk operations (ban multiple users)
- [ ] CSV export of user list

**Q2 2025:**

- [ ] Custom quota overrides
- [ ] Email templates
- [ ] Automated user emails
- [ ] Advanced filtering

**Q3 2025:**

- [ ] Team management
- [ ] Multi-admin support
- [ ] Role permissions customization
- [ ] API access for admins

---

**Last Updated:** 2025-12-26  
**Version:** 1.0  
**Maintained by:** Admin Team

_For administrator questions, contact: admin-support@gtmgenerator.com_
