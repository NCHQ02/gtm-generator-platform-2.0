# Changelog

**GTM JSON Generator - Version History**

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Planned

- Quota enforcement in application logic
- Email notification system
- Google Sheets direct integration
- Team workspaces
- Advanced analytics dashboard
- API access for integrations

---

## [0.0.0] - 2025-12-26

### Initial Release 🎉

This is the initial version of the GTM JSON Generator with core functionality complete.

#### ✨ Features

**Core Functionality:**

- Excel file upload and parsing (.xlsx format)
- Three-sheet structure support (Config, Variables, TrackingPlan)
- Column mapping (manual and AI-assisted)
- Real-time data validation with error/warning indicators
- Visual tracking plan editor
- GTM JSON generation and export
- Build history tracking with version control
- Public sharing of generated configurations

**AI Integration:**

- Google Gemini AI integration (2.5 Flash and 3 Pro models)
- AI-powered column auto-mapping
- Tracking plan audit with best practice recommendations
- Code snippet generation for developers
- Bilingual support (English/Vietnamese)
- AI usage statistics tracking

**User Management:**

- Firebase Authentication (Email/Password)
- Three-tier role system (Trial/User/Admin)
- User profile management
- Quota system defined (build limits per tier)
- Account suspension (soft ban) capability
- User usage tracking

**Admin Panel:**

- User directory with real-time data
- Create new users with email/password
- Change user roles on-the-fly
- Monitor usage and quotas per user
- Ban/Unban user accounts
- Secure admin-only access with route guards

**Cloud Features:**

- Real-time Firestore synchronization
- Cloud + LocalStorage hybrid persistence
- Cross-device workspace sync
- Offline-first architecture
- Manual push/pull sync controls

**User Experience:**

- Bauhaus-inspired design system
- Responsive layout (desktop-optimized)
- Mobile blocker for complexity management
- Framer Motion animations
- Toast notifications for user feedback
- Loading states and skeleton screens
- Step-by-step workflow (Connect → Map → Edit → Generate)
- Keyboard shortcuts ready (planned activation)

#### 🏗️ Technical

Architecture

**Frontend:**

- React 18.3.1 with TypeScript 5.8.2
- Vite 6.2.0 build tool
- Zustand 4.5.2 state management
- React Router DOM 6.30.2 for routing
- Framer Motion 11.0.8 for animations
- XLSX 0.18.5 for Excel parsing

**Backend:**

- Firebase Authentication
- Cloud Firestore NoSQL database
- Firestore Security Rules configured
- Google Gemini AI API integration

**Development:**

- TypeScript strict mode
- Component-based architecture
- Service layer abstraction
- Custom hooks
- Context providers (Auth)

#### 📁 Project Structure

```
- /components     - React components (AI, Layout, Steps, UI, Views, Visualizer)
- /contexts       - React Context providers
- /lib            - Core business logic (slices, hooks, generators, validators)
- /services       - External service integrations (Firebase, AI, Storage, Excel)
- /documents      - Comprehensive documentation
```

#### 🔒 Security

- Row-level security with Firestore rules
- Owner-based access control
- Admin override permissions
- Public shares read-only
- Environment variables for sensitive data
- Firebase authentication state management

#### 📚 Documentation

Complete documentation suite created:

- README.md - Project overview and quick start
- ARCHITECTURE.md - Technical architecture deep-dive
- USER_GUIDE.md - End-user documentation
- ADMIN_GUIDE.md - Administrator handbook
- QUOTA_SYSTEM.md - Quotas and limits reference
- API_REFERENCE.md - Developer API documentation
- TROUBLESHOOTING.md - Common issues and solutions
- DEPLOYMENT.md - Production deployment guide
- CHANGELOG.md - Version history (this file)

#### ⚠️ Known Limitations

**Not Yet Implemented:**

- Quota enforcement in UI (structure exists, enforcement pending)
  - Build quotas not checked before generation
  - AI call quotas not rate-limited
  - File size/row limits not validated
- Email notifications
- Google Sheets integration
- Team/organization workspaces
- API for external integrations
- Automated testing suite
- CI/CD pipeline

**Browser Support:**

- Desktop only (mobile intentionally blocked)
- Chrome 90+, Edge 90+, Firefox 88+, Safari 14+
- IE not supported

**Performance:**

- No code splitting yet
- No lazy loading for routes
- Large tracking plans (>500 rows) may be slow
- Bundle size not optimized (~1MB)

#### 🐛 Known Issues

1. **State Management:**

   - Large component files need refactoring (HistoryView 34KB, SettingsView 27KB)
   - Some TypeScript 'any' types remain

2. **AI Features:**

   - API keys stored in client state (should move to backend proxy)
   - No retry logic for failed AI calls
   - Rate limiting not implemented

3. **UI/UX:**

   - No undo/redo functionality
   - Limited keyboard shortcuts
   - No onboarding tutorial for new users

4. **Developer Experience:**
   - No test suite
   - Missing code comments in some areas
   - Bundle analysis not set up

#### 🎯 Success Metrics

**What Works Well:**

- ✅ Core GTM generation fully functional
- ✅ Excel parsing robust and reliable
- ✅ AI mapping accurate for standard sheets
- ✅ Admin panel complete and effective
- ✅ Firebase security rules properly configured
- ✅ Real-time sync working smoothly
- ✅ Authentication flow solid

**What Needs Improvement:**

- ⚠️ Quota enforcement (priority)
- ⚠️ Performance optimization
- ⚠️ Test coverage
- ⚠️ Error handling
- ⚠️ Documentation (now complete!)

---

## Version Numbering

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR** version when you make incompatible API changes
- **MINOR** version when you add functionality in a backwards compatible manner
- **PATCH** version when you make backwards compatible bug fixes

**Current Status:** `0.0.0` - Initial development release

**Next Version:** `0.1.0` - Quota enforcement + critical fixes

---

## Upgrade Guide

### From 0.0.0 to 0.1.0 (Planned)

**Breaking Changes:**

- None expected

**New Features:**

- Quota enforcement will block actions when limits reached
- Users may need to upgrade accounts to continue

**Migration Steps:**

1. No database migration needed
2. Existing data fully compatible
3. New quotas apply immediately after deployment

---

## Release Schedule

**Current:** Ad-hoc releases during development

**Planned:**

- Weekly releases during active development
- Monthly releases after v1.0
- Hotfixes as needed for critical bugs

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to propose changes and additions to this project.

---

## Support

- **Bug Reports:** GitHub Issues
- **Feature Requests:** GitHub Discussions
- **Security Issues:** security@gtmgenerator.com
- **General Support:** support@gtmgenerator.com

---

**Maintained by:** GTM Generator Development Team  
**Last Updated:** 2025-12-26  
**Current Version:** 0.0.0

---

## Legend

- `Added` for new features.
- `Changed` for changes in existing functionality.
- `Deprecated` for soon-to-be removed features.
- `Removed` for now removed features.
- `Fixed` for any bug fixes.
- `Security` in case of vulnerabilities.
