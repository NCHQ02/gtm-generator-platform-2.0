  import React, { useState } from "react";
  import { motion, AnimatePresence } from "framer-motion";
  import {
    BookOpen,
    ChevronRight,
    Terminal,
    Zap,
    Database,
    ShieldAlert,
    Code,
    ArrowRight,
    MousePointer2,
    CheckCircle,
    AlertTriangle,
    UploadCloud,
    LayoutTemplate,
    History,
    Archive,
    ArrowRightLeft,
    Network,
    Share2,
    Cloud,
    Wand2,
    Layers,
    Settings,
    Globe,
    FileJson,
    Key,
    Search,
    Cpu,
    Lock,
    FileSpreadsheet,
  } from "lucide-react";
  import { useAppStore } from "../../lib/store";

  // Fix framer-motion TS issue
  const MotionDiv = motion.div as any;

  // Helper Components for Guide
  const FeatureItem = ({ icon: Icon, title, text, badge }: any) => (
    <li className="flex gap-4 items-start p-4 bg-gray-50 border-2 border-transparent hover:border-bauhaus-black transition-colors group">
      <div className="mt-1 shrink-0 p-2 bg-white border-2 border-bauhaus-black shadow-sm group-hover:bg-bauhaus-yellow transition-colors">
        <Icon className="w-5 h-5 text-bauhaus-black" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-black text-bauhaus-black text-sm uppercase">
            {title}
          </span>
          {badge && (
            <span className="text-[10px] font-bold uppercase bg-bauhaus-blue text-white px-2 py-0.5">
              {badge}
            </span>
          )}
        </div>
        <span className="text-sm text-gray-600 leading-relaxed block font-medium">
          {text}
        </span>
      </div>
    </li>
  );

  const CodeSnippet = ({ label, code }: { label: string; code: string }) => (
    <div className="mt-4 border-2 border-bauhaus-black bg-[#1e1e1e] text-white p-0 shadow-hard-sm">
      <div className="bg-bauhaus-black px-3 py-1 text-[10px] font-bold uppercase text-gray-400 border-b border-gray-700 flex justify-between">
        <span>{label}</span>
        <span className="text-bauhaus-yellow">JS / Regex</span>
      </div>
      <pre className="p-3 font-mono text-xs overflow-x-auto text-green-400">
        <code>{code}</code>
      </pre>
    </div>
  );

  // Guide Data Structure
  const CHAPTERS = [
    {
      id: "getting-started",
      title: "01. Getting Started",
      icon: Key,
      description: "Account setup & API Configuration.",
      content: (
        <div className="space-y-8">
          <div>
            <h4 className="font-black uppercase text-lg mb-4 text-bauhaus-blue flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" /> Authentication & Roles
            </h4>
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              The system requires a secure login to protect your workspace data.
              Your role determines your limits:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <li className="border-2 border-gray-200 p-3 bg-white">
                <strong className="block text-bauhaus-black uppercase text-xs mb-1">
                  Trial User
                </strong>
                <span className="text-gray-500">
                  Limited to 5 projects. Basic AI features.
                </span>
              </li>
              <li className="border-2 border-bauhaus-blue p-3 bg-blue-50">
                <strong className="block text-bauhaus-blue uppercase text-xs mb-1">
                  Standard User
                </strong>
                <span className="text-gray-600">
                  Unlimited projects. Cloud Sync enabled.
                </span>
              </li>
              <li className="border-2 border-bauhaus-black p-3 bg-bauhaus-yellow">
                <strong className="block text-bauhaus-black uppercase text-xs mb-1">
                  Admin
                </strong>
                <span className="text-gray-800">
                  User management & system controls.
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-black uppercase text-lg mb-4 text-bauhaus-red flex items-center gap-2">
              <Cpu className="w-5 h-5" /> AI Central Setup
            </h4>
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              To use intelligent features like Auto-Tagging and Code Gen, you must
              configure a <strong>Gemini API Key</strong>.
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-sm font-medium text-gray-700">
              <li>
                Navigate to the{" "}
                <strong className="bg-bauhaus-black text-white px-1">
                  AI Central
                </strong>{" "}
                tab.
              </li>
              <li>
                Paste your Google Gemini API Key (Get one from Google AI Studio).
              </li>
              <li>
                Select your preferred model (<strong>Gemini 2.5 Flash</strong>{" "}
                recommended for speed).
              </li>
              <li>The key is stored locally in your browser for security.</li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: "ingestion",
      title: "02. Data Ingestion",
      icon: Database,
      description: "Importing from Excel, Sheets, or scanning Websites.",
      content: (
        <div className="space-y-8">
          <p className="text-sm text-gray-600">
            The <strong>Source</strong> tab offers three powerful ways to
            initialize your workspace.
          </p>

          <div className="space-y-4">
            <FeatureItem
              icon={FileSpreadsheet}
              title="Excel / CSV Upload"
              text="Drag & drop your tracking plan. The system attempts to auto-map columns like 'Event Name', 'Trigger', and 'Variables' using AI analysis of your headers."
            />
            <FeatureItem
              icon={LayoutTemplate}
              title="Google Sheets"
              text="Paste a PUBLIC Google Sheet link. The system creates a live connection to fetch the latest data schema."
            />
            <FeatureItem
              icon={Globe}
              title="AI Website Scanner"
              badge="NEW"
              text="Enter a URL (e.g. https://example.com). The AI will crawl the DOM, identify interactive elements (Buttons, Forms), and auto-generate a complete tracking plan for you."
            />
          </div>

          <div className="bg-yellow-50 border-l-4 border-bauhaus-yellow p-4 text-xs">
            <strong className="text-bauhaus-black uppercase block mb-1">
              Data Explorer Tip:
            </strong>
            After upload, you will enter the Data Explorer. Ensure you correctly
            assign which sheet contains your <strong>Tracking Plan</strong> vs.{" "}
            <strong>Variables</strong>. The AI usually guesses this, but manual
            verification is recommended.
          </div>
        </div>
      ),
    },
    {
      id: "workspace-logic",
      title: "03. Workspace & Logic",
      icon: Network,
      description: "Editing, Validating, and Global Rules.",
      content: (
        <div className="space-y-8">
          <div>
            <h4 className="font-black uppercase text-lg mb-4">Core Concepts</h4>
            <p className="text-sm text-gray-600 mb-4">
              The Workspace transforms your raw rows into structured GTM logic.
            </p>
            <div className="flex items-center gap-4 justify-center">
              <div className="border-2 border-bauhaus-black p-2 text-center min-w-[150px]">
                <div className="text-[10px] font-bold uppercase text-gray-400">
                  Row Input
                </div>
                <div className="font-mono text-xs font-bold">add_to_cart</div>
              </div>
              <div className="flex items-center justify-center">
                <ArrowRight className="w-4 h-4 text-bauhaus-blue" />
              </div>
              <div className="border-2 border-bauhaus-black p-2 text-center bg-bauhaus-black text-white min-w-[150px]">
                <div className="text-[10px] font-bold uppercase text-gray-500">
                  GTM Output
                </div>
                <div className="font-mono text-xs font-bold">Tag + Trigger</div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-black uppercase text-lg mb-4 text-bauhaus-blue flex items-center gap-2">
              <Settings className="w-5 h-5" /> Global Conditions (Config)
            </h4>
            <p className="text-sm text-gray-700 mb-4">
              Available in the <strong className="uppercase">Config</strong>{" "}
              drawer. Global conditions are rules applied to{" "}
              <strong>EVERY</strong> trigger in the workspace.
            </p>
            <div className="bg-white border-2 border-bauhaus-black p-4 shadow-hard-sm">
              <h5 className="font-bold text-sm uppercase mb-2">
                Use Case Example
              </h5>
              <ul className="list-disc pl-4 text-xs space-y-1 text-gray-600">
                <li>
                  <strong>Restriction:</strong> Only fire tags on Production
                  environment.
                </li>
                <li>
                  <strong>Setup:</strong> Add Global Condition:{" "}
                  <code>Page Hostname</code> <strong>EQUALS</strong>{" "}
                  <code>my-site.com</code>.
                </li>
                <li>
                  <strong>Result:</strong> All generated triggers will now have
                  this additional filter automatically attached.
                </li>
              </ul>
            </div>
          </div>

          <div>
            <h4 className="font-black uppercase text-lg mb-4 text-bauhaus-yellow flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-bauhaus-black" /> AI Toolbox
            </h4>
            <p className="text-sm text-gray-700">
              Located in the Top Bar. Use this for complex logic generation
              without leaving the UI.
            </p>
            <CodeSnippet
              label="AI Generated Regex"
              code="Input: 'Match pages ending in /thank-you'\nOutput: \/thank-you$"
            />
          </div>
        </div>
      ),
    },
    {
      id: "cloud-sync",
      title: "04. Cloud & Sync",
      icon: Cloud,
      description: "Synchronization and Public Sharing.",
      content: (
        <div className="space-y-8">
          <div>
            <h4 className="font-black uppercase text-lg mb-4 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5" /> Auto-Sync
            </h4>
            <p className="text-sm text-gray-600 mb-4">
              Toggle <strong>Auto-Sync</strong> in the Settings panel. This links
              your local workspace (IndexedDB) to the Cloud (Firestore).
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2 items-center text-green-700">
                <CheckCircle className="w-4 h-4" />{" "}
                <span>Real-time backup of rows and config.</span>
              </li>
              <li className="flex gap-2 items-center text-green-700">
                <CheckCircle className="w-4 h-4" />{" "}
                <span>Switch devices and continue working seamlessly.</span>
              </li>
              <li className="flex gap-2 items-center text-bauhaus-red">
                <Lock className="w-4 h-4" />{" "}
                <span>API Keys are NEVER synced to the cloud.</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-black uppercase text-lg mb-4 flex items-center gap-2">
              <Share2 className="w-5 h-5 text-bauhaus-blue" /> Public Sharing
            </h4>
            <div className="bg-blue-50 border-l-4 border-bauhaus-blue p-4">
              <p className="text-sm text-gray-700">
                In the <strong>History</strong> tab, click the{" "}
                <Share2 className="w-3 h-3 inline" /> icon on any build.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                This generates a unique, permanent public link (e.g.,{" "}
                <code>app.com/?share_id=xyz</code>). You can send this link to
                developers or clients. They can download the JSON file without
                logging in.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "deployment",
      title: "05. Visualizer & Deployment",
      icon: Layers,
      description: "Review logic flows before deployment.",
      content: (
        <div className="space-y-8">
          <p className="text-sm text-gray-600">
            Before downloading the JSON, use the <strong>Visualizer</strong> tab
            in the Result view to verify logic connections.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border-2 border-bauhaus-black p-4 shadow-hard-sm">
              <h5 className="font-bold uppercase text-sm mb-2 text-bauhaus-blue flex items-center gap-2">
                <Network className="w-4 h-4" /> Flow Chart Mode
              </h5>
              <p className="text-xs text-gray-600">
                A graphical node graph connecting <strong>Triggers (Left)</strong>{" "}
                to <strong>Tags (Right)</strong>. Hover over any node to highlight
                the relationship path. Great for spotting "Orphaned Tags" (tags
                with no triggers).
              </p>
            </div>

            <div className="bg-white border-2 border-bauhaus-black p-4 shadow-hard-sm">
              <h5 className="font-bold uppercase text-sm mb-2 text-bauhaus-yellow flex items-center gap-2">
                <LayoutTemplate className="w-4 h-4 text-bauhaus-black" /> List
                Mode
              </h5>
              <p className="text-xs text-gray-600">
                A hierarchical tree view. Useful for quickly scanning naming
                conventions and ensuring all parameters are correctly mapped.
              </p>
            </div>
          </div>

          <div className="bg-bauhaus-black text-white p-6 border-4 border-bauhaus-black shadow-hard">
            <h4 className="font-black uppercase text-lg mb-2 text-bauhaus-yellow flex items-center gap-2">
              <FileJson className="w-5 h-5" /> Deployment Guide
            </h4>
            <p className="text-sm opacity-80 mb-4">
              Follow these steps when importing to Google Tag Manager:
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-sm font-medium">
              <li>
                Go to <strong>Admin</strong> &gt;{" "}
                <strong>Import Container</strong>.
              </li>
              <li>Select the JSON file generated by this tool.</li>
              <li>Choose your Workspace (Default or New).</li>
              <li>
                <span className="text-bauhaus-red bg-white px-1 font-bold">
                  CRITICAL:
                </span>{" "}
                Select <strong>Merge</strong> &gt;{" "}
                <strong>Rename conflicting tags</strong>.
              </li>
              <li>
                Do NOT select "Overwrite" unless you want to delete all existing
                tags in your container.
              </li>
            </ol>
          </div>
        </div>
      ),
    },
  ];

  export const GuideView: React.FC = () => {
    const { setView } = useAppStore();
    const [activeChapter, setActiveChapter] = useState("getting-started");

    return (
      <div className="h-full overflow-y-auto bg-bauhaus-bg relative overflow-x-hidden">
        {/* --- BACKGROUND LAYER --- */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(#d1d5db 1.5px, transparent 1.5px)",
              backgroundSize: "24px 24px",
              opacity: 1,
            }}
          ></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-bauhaus-yellow border-b-4 border-l-4 border-bauhaus-black rounded-bl-full shadow-hard-lg z-0"></div>
          <div className="absolute bottom-[20%] left-0 w-16 h-48 bg-bauhaus-red border-t-4 border-r-4 border-b-4 border-bauhaus-black shadow-hard z-0"></div>
        </div>

        <div className="max-w-6xl mx-auto p-8 md:p-12 relative z-10">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 border-b-4 border-bauhaus-black pb-8 bg-white p-6 shadow-hard-sm gap-4">
            <div>
              <div className="bg-bauhaus-black text-white px-4 py-1 text-xs font-bold uppercase tracking-widest inline-block mb-3">
                Technical Manual v3.5
              </div>
              <h1 className="text-5xl md:text-6xl font-black uppercase text-bauhaus-black leading-none tracking-tighter">
                System
                <br />
                Guide
              </h1>
            </div>
            <div className="md:text-right">
              <div className="flex items-center gap-2 md:justify-end text-bauhaus-blue font-bold uppercase mb-1">
                <Terminal className="w-5 h-5" />
                <span>Live Docs</span>
              </div>
              <p className="text-xs text-gray-500 max-w-xs">
                Updated for AI Scanner, Cloud Sync & Visualizer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* LEFT: TOC */}
            <div className="lg:col-span-4">
              <div className="bg-white border-4 border-bauhaus-black shadow-hard sticky top-8">
                <div className="bg-bauhaus-black text-white px-4 py-3 font-bold uppercase text-sm border-b-4 border-bauhaus-black flex justify-between items-center">
                  <span>Navigation</span>
                  <BookOpen className="w-4 h-4 text-bauhaus-yellow" />
                </div>
                <div className="p-0">
                  {CHAPTERS.map((chapter) => (
                    <button
                      key={chapter.id}
                      onClick={() => setActiveChapter(chapter.id)}
                      className={`
                                      w-full text-left px-5 py-4 border-b-2 border-gray-100 last:border-0 flex items-center justify-between group transition-all
                                      ${
                                        activeChapter === chapter.id
                                          ? "bg-bauhaus-yellow"
                                          : "hover:bg-gray-50"
                                      }
                                  `}
                    >
                      <span
                        className={`font-bold uppercase text-xs md:text-sm ${
                          activeChapter === chapter.id
                            ? "text-bauhaus-black"
                            : "text-gray-500 group-hover:text-bauhaus-black"
                        }`}
                      >
                        {chapter.title}
                      </span>
                      {activeChapter === chapter.id && (
                        <ArrowRight className="w-4 h-4 text-bauhaus-black" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="p-4 bg-gray-100 border-t-4 border-bauhaus-black">
                  <button
                    onClick={() => setView("home")}
                    className="w-full bg-white border-2 border-bauhaus-black py-3 font-black uppercase text-xs hover:bg-bauhaus-black hover:text-white transition-colors shadow-sm"
                  >
                    Return Home
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: CONTENT */}
            <div className="lg:col-span-8">
              <div className="space-y-8">
                <AnimatePresence mode="wait">
                  {CHAPTERS.map((chapter) => {
                    if (chapter.id !== activeChapter) return null;
                    const Icon = chapter.icon;

                    return (
                      <MotionDiv
                        key={chapter.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                      >
                        {/* Chapter Header */}
                        <div className="bg-bauhaus-black text-white p-8 border-4 border-bauhaus-black shadow-hard mb-8 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-8 opacity-20">
                            <Icon size={120} strokeWidth={1} />
                          </div>
                          <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="bg-bauhaus-yellow text-bauhaus-black p-2 shadow-hard-sm">
                                <Icon className="w-6 h-6" />
                              </div>
                              <span className="font-mono text-bauhaus-yellow uppercase text-sm">
                                Section {chapter.id}
                              </span>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">
                              {chapter.title}
                            </h2>
                            <p className="text-gray-400 text-base md:text-lg">
                              {chapter.description}
                            </p>
                          </div>
                        </div>

                        {/* Content Body */}
                        <div className="bg-white border-4 border-bauhaus-black p-6 md:p-8 shadow-hard-lg min-h-[400px]">
                          {chapter.content}
                        </div>
                      </MotionDiv>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
