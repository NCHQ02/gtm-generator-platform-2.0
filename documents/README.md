# GTM JSON Generator

**AI-Powered Google Tag Manager Configuration Tool**

[![Version](https://img.shields.io/badge/version-0.0.0-blue.svg)](https://github.com)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB)](https://reactjs.org/)

> Transform your tracking plans into Google Tag Manager configurations automatically with AI-powered assistance.

---

## 📖 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Support](#support)
- [License](#license)

---

## 🎯 Overview

GTM JSON Generator is a web-based application that automates the creation of Google Tag Manager (GTM) container configurations from structured tracking plans. It leverages Google's Gemini AI to intelligently map data fields, validate configurations, and generate production-ready GTM JSON files.

**Perfect for:**

- Digital Marketing Teams
- Analytics Engineers
- Marketing Operations Specialists
- Agencies managing multiple GTM containers

---

## ✨ Key Features

### 🚀 Core Capabilities

- **Multiple Data Sources**: Upload Excel files or connect Google Sheets
- **AI-Powered Mapping**: Automatically map your columns to GTM fields using Gemini AI
- **Smart Validation**: Real-time validation with error detection and warnings
- **Visual Editor**: Edit and refine your tracking plan with an intuitive interface
- **GTM JSON Export**: Generate production-ready GTM container JSON files
- **Build History**: Track all your generated configurations with version control

### 🤖 AI Features

- **Auto-Mapping**: Intelligently map headers to GTM structure
- **Code Audit**: Validate your tracking plan for errors and best practices
- **Code Generation**: Generate implementation snippets for developers
- **Multi-Model Support**: Choose between Gemini 2.5 Flash (fast) or Gemini 3 Pro (accurate)
- **Bilingual**: Full support for English and Vietnamese

### 👥 User Management

- **Role-Based Access**: Admin, User, and Trial tiers
- **Cloud Sync**: Real-time workspace synchronization across devices
- **Collaboration**: Share generated configurations publicly
- **Quota Management**: Built-in usage limits per user tier

### 🎨 User Experience

- **Bauhaus Design**: Modern, geometric design language
- **Responsive**: Optimized for desktop (mobile blocked for complexity)
- **Real-time Updates**: Live preview of changes
- **Keyboard Shortcuts**: Power user features
- **Dark Patterns**: Professional look and feel

---

## 🛠️ Tech Stack

### Frontend

- **React 18.3.1** - UI framework
- **TypeScript 5.8.2** - Type safety
- **Vite 6.2.0** - Build tool
- **Zustand 4.5.2** - State management
- **React Router DOM 6.30.2** - Client-side routing
- **Framer Motion 11.0.8** - Animations
- **Lucide React 0.344.0** - Icons

### Backend & Services

- **Firebase Authentication** - User authentication
- **Firestore** - NoSQL database
- **Google Gemini AI** - AI capabilities
- **XLSX 0.18.5** - Excel file processing

### Development

- **Node.js** - Runtime environment
- **npm** - Package manager
- **Git** - Version control

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Firebase Project** (for production)
- **Google Gemini API Key** (for AI features)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd gtm-json-generator
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Start development server**

   ```bash
   npm run dev
   ```

5. **Open browser**

   Navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
gtm-json-generator/
├── components/          # React components
│   ├── ai/             # AI-related components
│   ├── layout/         # Layout components (Sidebar, Header)
│   ├── steps/          # Workflow step components
│   ├── ui/             # Reusable UI primitives
│   ├── views/          # Page views (12 routes)
│   └── visualizer/     # Data visualization components
├── contexts/           # React Context providers
│   └── AuthContext.tsx # Authentication context
├── lib/                # Core business logic
│   ├── slices/         # Zustand store slices
│   │   ├── projectSlice.ts
│   │   ├── uiSlice.ts
│   │   └── historySlice.ts
│   ├── hooks/          # Custom React hooks
│   ├── generators.ts   # GTM JSON generation logic
│   ├── processor.ts    # Data processing pipeline
│   ├── types.ts        # TypeScript type definitions
│   ├── validators.ts   # Validation logic
│   └── utils.ts        # Utility functions
├── services/           # External service integrations
│   ├── ai.ts          # Google Gemini AI service
│   ├── db.ts          # Firestore wrapper
│   ├── firebase.ts    # Firebase configuration
│   ├── storage.ts     # Cloud sync & persistence
│   └── excelService.ts # Excel parsing service
├── documents/          # Documentation
│   ├── README.md
│   ├── ARCHITECTURE.md
│   ├── USER_GUIDE.md
│   ├── ADMIN_GUIDE.md
│   └── ... (more docs)
├── App.tsx            # Main application & routing
├── index.tsx          # Entry point
├── index.html         # HTML template
├── vite.config.ts     # Vite configuration
├── tsconfig.json      # TypeScript configuration
├── firestore.rules    # Firestore security rules
└── package.json       # Dependencies & scripts
```

---

## 📚 Documentation

### For Users

- **[User Guide](./USER_GUIDE.md)** - Complete guide to using the application
- **[Troubleshooting](./TROUBLESHOOTING.md)** - Common issues and solutions

### For Administrators

- **[Admin Guide](./ADMIN_GUIDE.md)** - User management and system administration
- **[Quota System](./QUOTA_SYSTEM.md)** - Understanding user tiers and limits

### For Developers

- **[Architecture](./ARCHITECTURE.md)** - Technical architecture and design decisions
- **[API Reference](./API_REFERENCE.md)** - Code API documentation
- **[Contributing](./CONTRIBUTING.md)** - Guidelines for contributing
- **[Deployment](./DEPLOYMENT.md)** - Deployment instructions

### Project Management

- **[Changelog](./CHANGELOG.md)** - Version history and release notes

---

## 🎯 Quick Start Guide

### As a Trial User

1. **Sign Up**: Create an account (free trial, 5 builds)
2. **Upload Data**: Upload your tracking plan Excel file
3. **Map Columns**: Let AI auto-map or map manually
4. **Edit Plan**: Review and refine your tracking plan
5. **Generate**: Create your GTM JSON file
6. **Download**: Get your configuration file
7. **Import to GTM**: Upload to Google Tag Manager

### As an Admin

1. **Access Admin Panel**: Navigate to `/admin` route
2. **Create Users**: Add new users with email/password
3. **Manage Roles**: Assign trial/user/admin roles
4. **Monitor Usage**: Track user quota consumption
5. **Ban/Unban**: Suspend problematic accounts if needed

---

## 💡 Use Cases

### Marketing Team

> "We manage 20+ GTM containers for different markets. This tool saves us 10+ hours per container setup."

**Workflow:**

1. Export tracking plan from Google Sheets
2. Upload to GTM Generator
3. Use AI to auto-map fields
4. Review and adjust
5. Generate GTM JSON
6. Import to all containers

### Agency

> "We onboard new clients weekly. This tool standardizes our GTM setup process."

**Workflow:**

1. Use template tracking plan
2. Customize per client
3. Generate GTM config in minutes
4. Client approval via shared link
5. Deploy to production

### Analytics Engineer

> "Complex tracking plans with 100+ events used to take days. Now it's done in hours."

**Workflow:**

1. Design tracking plan in Excel
2. Validate with AI audit feature
3. Auto-generate GTM JSON
4. Version control in Git
5. CI/CD deployment

---

## 🔐 Security

- **Firebase Authentication**: Industry-standard OAuth 2.0
- **Firestore Security Rules**: Row-level security
- **Client-side Encryption**: Sensitive data encrypted
- **HTTPS Only**: All traffic encrypted in transit
- **No Data Selling**: Your data stays yours

---

## 📊 Roadmap

### ✅ Completed

- [x] Core GTM JSON generation
- [x] AI-powered mapping
- [x] User authentication & roles
- [x] Cloud sync
- [x] Build history
- [x] Public sharing

### 🚧 In Progress

- [ ] Quota enforcement in UI
- [ ] Email notifications
- [ ] Usage analytics dashboard

### 🔮 Planned

- [ ] Google Sheets direct integration
- [ ] Team workspaces
- [ ] API access
- [ ] Zapier integration
- [ ] Mobile app

---

## 🤝 Support

### Community Support

- **GitHub Issues**: [Report bugs or request features](https://github.com/your-repo/issues)
- **Discussions**: [Ask questions](https://github.com/your-repo/discussions)

### Priority Support

- **Email**: support@gtmgenerator.com (Pro tier and above)
- **Response Time**: 24-48 hours

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Google Gemini AI** - For AI capabilities
- **Firebase** - For backend infrastructure
- **Bauhaus Design Movement** - For design inspiration
- **Open Source Community** - For amazing tools and libraries

---

## 📞 Contact

- **Website**: https://gtmgenerator.com
- **Email**: hello@gtmgenerator.com
- **Twitter**: @gtmgenerator

---

**Made with ❤️ by the GTM Generator Team**

_Automating GTM configurations, one tracking plan at a time._
