# Contributing Guide

**GTM JSON Generator - Contribution Guidelines**

Thank you for your interest in contributing to the GTM JSON Generator! This document provides guidelines and instructions for contributing.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Submitting Changes](#submitting-changes)
- [Review Process](#review-process)
- [Release Process](#release-process)

---

## 🤝 Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. By participating in this project, you agree to:

- ✅ Be respectful and inclusive
- ✅ Accept constructive criticism gracefully
- ✅ Focus on what is best for the community
- ✅ Show empathy towards others

### Unacceptable Behavior

- ❌ Harassment or discriminatory language
- ❌ Trolling or insulting comments
- ❌ Personal or political attacks
- ❌ Publishing others' private information
- ❌ Spam or off-topic content

---

## 🚀 Getting Started

### Prerequisites

Before contributing, ensure you have:

```bash
✅ Node.js 18+ installed
✅ npm 9+ installed
✅ Git configured
✅ Code editor (VS Code recommended)
✅ Firebase project (for testing)
✅ Basic TypeScript knowledge
```

### Development Setup

**1. Fork the repository**

```bash
# Click "Fork" on GitHub
# Then clone YOUR fork
git clone https://github.com/YOUR_USERNAME/gtm-json-generator.git
cd gtm-json-generator
```

**2. Add upstream remote**

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/gtm-json-generator.git
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment**

```bash
cp .env.example .env.local
# Edit .env.local with your Firebase credentials
```

**5. Run development server**

```bash
npm run dev
```

**6. Verify setup**

- Open `http://localhost:5173`
- Test login flow
- Upload a sample Excel file
- Verify all features work

---

## 💻 Development Workflow

### Branching Strategy

We use **Git Flow**:

```
main          - Production-ready code
├─ develop    - Next release development
   ├─ feature/add-new-feature
   ├─ bugfix/fix-upload-issue
   └─ hotfix/critical-security-fix
```

### Creating a Feature Branch

```bash
# Update your fork
git checkout develop
git pull upstream develop

# Create feature branch
git checkout -b feature/your-feature-name

# Work on your feature
# ... make changes ...

# Commit regularly
git add .
git commit -m "feat: add amazing feature"

# Push to your fork
git push origin feature/your-feature-name
```

### Branch Naming

```
feature/   - New features           → feature/ai-chat-assistant
bugfix/    - Bug fixes              → bugfix/upload-validation
hotfix/    - Critical production fixes → hotfix/security-patch
docs/      - Documentation updates  → docs/update-user-guide
refactor/  - Code refactoring       → refactor/reduce-component-size
test/      - Adding tests           → test/add-validator-tests
```

---

## 📐 Coding Standards

### TypeScript

**Use strict types:**

```typescript
// ✅ GOOD
interface User {
  id: string;
  email: string;
  role: "admin" | "user" | "trial";
}

// ❌ BAD
interface User {
  id: any;
  email: any;
  role: string;
}
```

**Avoid `any` type:**

```typescript
// ✅ GOOD
function processData(data: ParsedData): ProcessorResult {
  // ...
}

// ❌ BAD
function processData(data: any): any {
  // ...
}
```

**Use proper null/undefined handling:**

```typescript
// ✅ GOOD
const user = userProfile ?? defaultUser;
const name = user.displayName || "Anonymous";

// ❌ BAD
const user = userProfile ? userProfile : defaultUser;
```

### React Components

**Functional components with TypeScript:**

```typescript
// ✅ GOOD
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = "primary",
}) => {
  return (
    <button onClick={onClick} className={`btn-${variant}`}>
      {label}
    </button>
  );
};

// ❌ BAD - No types
export const Button = ({ label, onClick }) => {
  return <button onClick={onClick}>{label}</button>;
};
```

**Use hooks correctly:**

```typescript
// ✅ GOOD
const { project, setProjectData } = useAppStore();

useEffect(() => {
  loadData();
}, [dependencies]); // Include dependencies

// ❌ BAD
useEffect(() => {
  loadData();
}, []); // Missing dependencies warning
```

### Code Organization

**File structure:**

```
components/
├── MyComponent.tsx          - Component implementation
├── MyComponent.types.ts     - Type definitions (if complex)
└── MyComponent.test.tsx     - Tests (when implemented)
```

**Import order:**

```typescript
// 1. External libraries
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// 2. Internal services
import { storageService } from "../services/storage";
import { useAuth } from "../contexts/AuthContext";

// 3. Types
import type { UserProfile, ProjectState } from "../lib/types";

// 4. Utilities
import { formatDate } from "../lib/utils";

// 5. Components
import { Button } from "./ui/Button";

// 6. Styles (if any)
import "./MyComponent.css";
```

### Naming Conventions

```typescript
// Components: PascalCase
LoginView, AdminPanel, QuotaWidget;

// Functions/variables: camelCase
getUserProfile, handleSubmit, isAuthenticated;

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 5000000;
const DEFAULT_ROLE = "trial";

// Types/Interfaces: PascalCase
interface UserProfile {}
type UserRole = "admin" | "user" | "trial";

// Files: kebab-case or PascalCase (components)
user - profile.ts, UserProfile.tsx;
```

### Comments

**Document complex logic:**

```typescript
// ✅ GOOD
// Transforms cloud data by decoding keys that were encoded
// to avoid Firestore's restriction on dots in field names
function restoreFromCloud(cloudData: any): any {
  // ...
}

// ❌ BAD
// Restore function
function restoreFromCloud(cloudData: any): any {
  // ...
}
```

**Use JSDoc for functions:**

```typescript
/**
 * Generates GTM JSON configuration from tracking plan
 * @param config - Container configuration
 * @param variables - GTM variables array
 * @param trackingPlan - Validated tracking rows
 * @returns ProcessorResult with generated JSON or errors
 */
export function generateGTM(
  config: ConfigMap,
  variables: VariableRow[],
  trackingPlan: EnhancedTrackingRow[]
): ProcessorResult {
  // ...
}
```

---

## 🎯 What to Contribute

### High Priority

We especially welcome contributions in these areas:

1. **Quota Enforcement** 🔴

   - Implement build quota checks
   - Add AI rate limiting
   - File size validation
   - Row count limits

2. **Testing** 🟡

   - Unit tests for validators
   - Integration tests for services
   - E2E tests for critical flows
   - Test utilities and mocks

3. **Performance** 🟡

   - Code splitting
   - Lazy loading
   - Bundle optimization
   - Virtual scrolling for large tables

4. **Documentation** 🟢
   - Code comments
   - API documentation
   - Video tutorials
   - Blog posts

### Good First Issues

Look for issues labeled `good-first-issue` on GitHub. These are:

- Well-defined and scoped
- Don't require deep codebase knowledge
- Have clear acceptance criteria
- Perfect for new contributors

### Feature Requests

Before implementing a new feature:

1. **Check if it already exists** in issues/PRs
2. **Open a discussion** first (don't code yet!)
3. **Wait for approval** from maintainers
4. **Get design feedback** if UI changes
5. **Then start coding**

---

## 📝 Submitting Changes

### Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

**Format:**

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**

```
feat:     New feature
fix:      Bug fix
docs:     Documentation only
style:    Formatting, missing semicolons, etc.
refactor: Code change that neither fixes a bug nor adds a feature
perf:     Performance improvement
test:     Adding tests
chore:    Updating build tasks, package manager configs, etc.
```

**Examples:**

```bash
# Feature
git commit -m "feat(ai): add chat assistant capability"

# Bug fix
git commit -m "fix(upload): validate file extension before parsing"

# Documentation
git commit -m "docs(readme): update installation instructions"

# Refactor
git commit -m "refactor(components): reduce HistoryView component size"

# Breaking change
git commit -m "feat(auth)!: migrate to Firebase v10

BREAKING CHANGE: Firebase v9 no longer supported"
```

### Pull Request Process

**1. Ensure your code:**

```
✅ Follows coding standards
✅ Includes comments for complex logic
✅ Has no linting errors (npm run lint)
✅ Builds successfully (npm run build)
✅ Works in dev mode (npm run dev)
✅ Includes tests (when applicable)
```

**2. Update documentation:**

```
✅ Update README if adding features
✅ Update USER_GUIDE if user-facing
✅ Update API_REFERENCE if changing APIs
✅ Add entry to CHANGELOG
```

**3. Create pull request:**

```
Title: <type>: <short description>

Description:
## What
Brief description of what changed

## Why
Why this change was needed

## How
How it was implemented

## Testing
How to test this change

## Screenshots (if UI changes)
Before / After images

## Checklist
- [ ] Code follows style guidelines
- [ ] Documentation updated
- [ ] Tested locally
- [ ] No breaking changes (or documented)
```

**4. Link related issues:**

```markdown
Fixes #123
Closes #456
Related to #789
```

### Review Expectations

**Reviewers will check:**

- Code quality and style
- TypeScript types
- Performance implications
- Security concerns
- Breaking changes
- Documentation completeness
- Test coverage (when available)

**Timeline:**

- Initial review: Within 3 business days
- Follow-up reviews: Within 1 business day
- Merge: After 1-2 approvals (depending on size)

**Feedback:**

- Be open to feedback
- Ask questions if unclear
- Make requested changes
- Re-request review when ready

---

## 🔍 Review Process

### As a Reviewer

**Be:**

- ✅ Respectful and constructive
- ✅ Specific with suggestions
- ✅ Timely with reviews
- ✅ Helpful to new contributors

**Check for:**

- Functionality works as described
- Code follows standards
- No security issues
- Documentation updated
- No unnecessary complexity

**Use GitHub suggestions:**

````markdown
```suggestion
const user = userProfile ?? defaultUser;
```
````

```

### As a Contributor

**Respond to feedback:**
- Thank reviewers
- Ask for clarification if needed
- Make requested changes promptly
- Explain decisions if disagreeing (politely)

**After approval:**
- Squash commits if requested
- Rebase on latest develop
- Wait for maintainer to merge

---

## 🚀 Release Process

### Version Bumping

We use Semantic Versioning:
- `MAJOR.MINOR.PATCH`
- Example: `1.2.3`

**When to bump:**
```

MAJOR: Breaking changes
MINOR: New features (backward compatible)
PATCH: Bug fixes

```

### Release Checklist

**Maintainers only:**

```

□ Update version in package.json
□ Update CHANGELOG.md
□ Create git tag (vX.Y.Z)
□ Push tag to GitHub
□ Create GitHub release
□ Deploy to production
□ Announce release
□ Monitor for issues

```

---

## 📞 Getting Help

### Resources

- **Documentation:** `/documents` folder
- **GitHub Discussions:** For questions
- **GitHub Issues:** For bugs/features
- **Email:** dev@gtmgenerator.com

### Office Hours

Community calls (coming soon):
- Weekly dev sync
- Monthly contributor meeting
- Quarterly planning session

---

## 🙏 Recognition

### Contributors

All contributors will be:
- Listed in README.md
- Credited in release notes
- Thanked publicly

### Hall of Fame

Top contributors may receive:
- Special Discord role
- Early access to new features
- Swag (when available)
- Professional references

---

## 📜 License

By contributing, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

**Thank you for contributing to GTM JSON Generator! 🎉**

Your contributions make this project better for everyone.

---

**Maintained by:** Development Team
**Last Updated:** 2025-12-26
**Version:** 1.0
```
