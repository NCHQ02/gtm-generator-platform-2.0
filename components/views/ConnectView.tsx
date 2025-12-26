
import React, { useState, useEffect, useRef } from "react";
import {
  Minus,
  Square as SquareIcon,
  X,
  Sparkles,
  ZapOff,
  Terminal,
  Activity,
  Cpu,
  HardDrive,
  ArrowRight,
  Upload,
  CheckCircle,
  FileJson,
  Trash2,
  Download
} from "lucide-react";
import {
  parseExcelFile,
  fetchFromGoogleSheet,
  parseWorkbookWithMapping,
  DEFAULT_CONFIG,
} from "../../services/excelService";
import { mapColumnsWithAI, generateAutoTrackingPlan } from "../../services/ai";
import {
  REQUIRED_TRACKING_COLUMNS,
  validateTrackingRow,
} from "../../lib/validators";
import {
  DataSource,
  ParsedData,
  SheetSchema,
  ConfigMap,
  ExistingContainerSummary,
  DataSourceType,
} from "../../lib/types";
import { DataExplorerView } from "./DataExplorerView";
import { MappingStep } from "../steps/MappingStep";
import { UploadStep } from "../steps/UploadStep";
import * as XLSX from "xlsx";
import { motion } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { useToast } from "../../lib/toast";

// Fix TypeScript error for framer-motion
const MotionDiv = motion.div as any;

// Fake Terminal Line Component
const TerminalLine = ({ text, delay }: { text: string; delay: number }) => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!show) return null;
  return (
    <div className="font-mono text-[10px] text-green-400 mb-1">&gt; {text}</div>
  );
};

export const ConnectView: React.FC = () => {
  const { setProjectData, project, setView, setExistingContainer } =
    useAppStore();
  const { addToast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const [showExplorer, setShowExplorer] = useState(false);
  const [mappingMode, setMappingMode] = useState(false);

  // State to hold raw workbook data before final parsing
  const [currentWorkbook, setCurrentWorkbook] = useState<XLSX.WorkBook | null>(
    null
  );
  const [schema, setSchema] = useState<SheetSchema | null>(null);
  const [tempSource, setTempSource] = useState<DataSource | null>(null);

  // Data ready for mapping
  const [rawFileHeaders, setRawFileHeaders] = useState<string[]>([]);
  const [rawDataRows, setRawDataRows] = useState<any[]>([]);
  const [parsedConfig, setParsedConfig] = useState<ConfigMap>({});
  const [parsedVariables, setParsedVariables] = useState<any[]>([]);

  const [aiSuggestedMapping, setAiSuggestedMapping] = useState<
    Record<string, string>
  >({});

  const gtmFileInputRef = useRef<HTMLInputElement>(null);

  const isAiReady = !!project.apiKey;
  const isMappingEnabled = project.aiConfig?.capabilities?.mapping;
  const existingGtm = project.existingContainer;

  // --- PROCESSING LOGIC ---
  const processInitialUpload = async (
    schema: SheetSchema,
    workbook: XLSX.WorkBook,
    sourceName: string,
    sourceType: DataSourceType,
    sourceUrl?: string
  ) => {
    // Store raw workbook and schema
    setCurrentWorkbook(workbook);
    setSchema(schema);

    const source: DataSource = {
      id: `source-${Date.now()}`,
      type: sourceType,
      name: sourceName,
      url: sourceUrl,
      uploadedAt: new Date().toISOString(),
      parsedSchema: schema,
    };
    setTempSource(source);
    setShowExplorer(true);
    setMappingMode(false);

    addToast({
      type: "info",
      title: "File Loaded",
      message: `Found ${schema.sheets.length} sheets. Please confirm structure.`,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setLoadingPhase("Parsing File...");
    setError(null);
    try {
      const { schema, workbook } = await parseExcelFile(file, true);
      // Local File Upload
      await processInitialUpload(schema, workbook, file.name, "excel");
    } catch (err: any) {
      const msg = err.message || "Failed to parse file.";
      setError(msg);
      addToast({ type: "error", title: "Upload Failed", message: msg });
      e.target.value = "";
    } finally {
      setIsLoading(false);
      setLoadingPhase("");
    }
  };

  const handleUrlImport = async (url: string) => {
    setIsLoading(true);
    setLoadingPhase("Fetching Google Sheets...");
    setError(null);
    try {
      const { schema, workbook } = await fetchFromGoogleSheet(url, true);
      // Google Sheet Import
      await processInitialUpload(
        schema,
        workbook,
        "Google Sheet Import",
        "google-sheet",
        url
      );
    } catch (err: any) {
      const msg = err.message || "Failed to fetch sheet.";
      setError(msg);
      addToast({ type: "error", title: "Import Failed", message: msg });
    } finally {
      setIsLoading(false);
      setLoadingPhase("");
    }
  };

  // --- GTM INGESTION LOGIC ---
  const handleGtmImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);

        // Basic Validation of GTM Export format
        if (
          !json.containerVersion ||
          !Array.isArray(json.containerVersion.tag)
        ) {
          throw new Error("Invalid GTM Export JSON format.");
        }

        const cv = json.containerVersion;

        const summary: ExistingContainerSummary = {
          containerId: cv.container?.publicId || "GTM-UNKNOWN",
          fileName: file.name,
          importedAt: new Date().toISOString(),
          tagNames: cv.tag.map((t: any) => t.name),
          triggerNames: cv.trigger.map((t: any) => t.name),
          variableNames: cv.variable.map((t: any) => t.name),
        };

        setExistingContainer(summary);
        addToast({
          type: "success",
          title: "GTM Container Ingested",
          message: `Analyzed ${summary.tagNames.length} Tags for duplicate detection.`,
        });
      } catch (err: any) {
        addToast({
          type: "error",
          title: "Ingest Failed",
          message: err.message,
        });
      } finally {
        if (gtmFileInputRef.current) gtmFileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleClearGtm = () => {
    setExistingContainer(null);
    addToast({
      type: "info",
      title: "Cleared",
      message: "Existing container data removed.",
    });
  };

  // --- NEW: HTML AUTO-TAGGING HANDLER ---
  const handleHtmlScan = async (input: string) => {
    if (!isAiReady) {
      addToast({
        type: "error",
        title: "AI Required",
        message: "Please configure Gemini API Key in AI Central first.",
      });
      setView("ai-hub");
      return;
    }

    setIsLoading(true);
    setLoadingPhase("Accessing Source...");
    setError(null);

    try {
      let htmlContent = input;
      let sourceUrl = "";

      // Check if input is a URL
      if (input.startsWith("http://") || input.startsWith("https://")) {
        setLoadingPhase("Fetching Website (Proxy)...");
        sourceUrl = input;
        try {
          // Using allorigins.win as a public CORS proxy
          const response = await fetch(
            `https://api.allorigins.win/get?url=${encodeURIComponent(input)}`
          );
          if (!response.ok) throw new Error("Proxy fetch failed");
          const data = await response.json();
          htmlContent = data.contents;

          if (!htmlContent) throw new Error("Empty response from URL");
        } catch (fetchErr) {
          throw new Error(
            "Could not fetch URL. The site might block proxies. Please use 'Manual Source Code Paste' instead."
          );
        }
      }

      setLoadingPhase("AI Analyzing DOM Structure...");

      // 1. Call AI Service
      const trackingPlanRaw = await generateAutoTrackingPlan(htmlContent);

      if (!Array.isArray(trackingPlanRaw) || trackingPlanRaw.length === 0) {
        throw new Error("AI could not find any trackable elements.");
      }

      // 2. Normalize Data
      const normalizedRows = trackingPlanRaw.map((row: any, idx) => {
        const errors = validateTrackingRow(row);
        return {
          ...row,
          id: `auto-row-${idx}-${Date.now()}`,
          isActive: true,
          isValid: errors.length === 0,
          errors: errors,
        };
      });

      // 3. Create Source & Data
      const source: DataSource = {
        id: `scan-${Date.now()}`,
        type: "ai-scan",
        name: input.startsWith("http") ? input : "Raw HTML Scan",
        url: sourceUrl,
        uploadedAt: new Date().toISOString(),
      };

      // Strict Default Config using the Global Constant
      const defaultConfig: ConfigMap = {
        ...DEFAULT_CONFIG,
        workspaceName: "AI Auto-Generated Workspace",
      };

      const finalData: ParsedData = {
        config: defaultConfig,
        variables: [],
        trackingPlan: normalizedRows,
      };

      setProjectData(finalData, source);
      addToast({
        type: "success",
        title: "Scan Complete",
        message: `Generated ${normalizedRows.length} events from source.`,
      });
    } catch (err: any) {
      setError(err.message || "AI Analysis Failed");
      addToast({ type: "error", title: "Scan Failed", message: err.message });
    } finally {
      setIsLoading(false);
      setLoadingPhase("");
    }
  };

  // Called when user selects sheets in DataExplorerView
  const handleContinueFromExplorer = async (mapping: {
    tracking: string;
    config: string;
    variables: string;
  }) => {
    if (!currentWorkbook || !tempSource) return;

    // 1. Parse specific sheets based on user mapping
    const parsedData = parseWorkbookWithMapping(currentWorkbook, mapping);

    // 2. Prepare for Mapping Step (if needed) or direct workspace
    setParsedConfig(parsedData.config);
    setParsedVariables(parsedData.variables);

    // Extract Raw rows for the tracking sheet for the Mapper
    const trackingSheet = currentWorkbook.Sheets[mapping.tracking];
    const rawJson = XLSX.utils.sheet_to_json<any>(trackingSheet);
    setRawDataRows(rawJson);

    // Extract headers
    const rawHeaders =
      XLSX.utils.sheet_to_json<any[]>(trackingSheet, { header: 1 })[0] || [];
    setRawFileHeaders(rawHeaders);

    // 3. AI Mapping Logic
    if (isAiReady && isMappingEnabled) {
      setLoadingPhase("AI Intelligent Mapping...");
      let suggestedMap = {};
      try {
        suggestedMap = await mapColumnsWithAI(
          rawHeaders,
          REQUIRED_TRACKING_COLUMNS
        );
      } catch (aiError) {
        console.warn("AI Mapping skipped", aiError);
      }
      setAiSuggestedMapping(suggestedMap);
    } else {
      setAiSuggestedMapping({});
    }

    setShowExplorer(false);
    setMappingMode(true);
  };

  const handleConfirmMapping = (mapping: Record<string, string>) => {
    if (!tempSource) return;

    const normalizedRows = rawDataRows.map((row, idx) => {
      const newRow: any = {};
      Object.entries(mapping).forEach(([sysCol, fileCol]) => {
        newRow[sysCol] = row[fileCol];
      });

      const errors = validateTrackingRow(newRow);
      return {
        ...newRow,
        id: `row-${idx}-${Date.now()}`,
        isActive: true,
        isValid: errors.length === 0,
        errors: errors,
      };
    });

    const finalData: ParsedData = {
      config: parsedConfig,
      variables: parsedVariables,
      trackingPlan: normalizedRows,
    };

    setProjectData(finalData, tempSource);
    
    if (project.isCloudSyncEnabled) {
        addToast({ type: 'info', title: 'Cloud Sync', message: 'Data syncing to Firestore (Text Mode).' });
    }

    setMappingMode(false);
    addToast({
      type: "success",
      title: "Project Initialized",
      message: `${normalizedRows.length} events loaded into workspace.`,
    });
  };

  // --- SUB-VIEWS RENDER ---
  if (mappingMode) {
    return (
      <MappingStep
        fileHeaders={rawFileHeaders}
        suggestedMapping={aiSuggestedMapping}
        onConfirm={handleConfirmMapping}
        onCancel={() => {
          setMappingMode(false);
          setShowExplorer(true);
        }}
      />
    );
  }

  if (showExplorer && schema) {
    return (
      <DataExplorerView
        schema={schema}
        onContinue={handleContinueFromExplorer}
        onBack={() => {
          setShowExplorer(false);
          setSchema(null);
        }}
      />
    );
  }

  // --- DEFAULT UPLOAD UI ---
  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-bauhaus-bg overflow-hidden">
      {/* LEFT PANEL (DARK MODE / BRANDING) */}
      <div className="w-full md:w-5/12 bg-bauhaus-black text-white relative overflow-hidden flex flex-col p-8 md:p-12">
        {/* Animated Background Shapes */}
        <MotionDiv
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -left-20 w-64 h-64 border-[20px] border-bauhaus-yellow rounded-full opacity-10 pointer-events-none"
        />
        <MotionDiv
          animate={{ y: [0, -30, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 right-10 w-32 h-32 bg-bauhaus-blue opacity-20 pointer-events-none"
        />

        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <div className="inline-block bg-white text-bauhaus-black px-4 py-1 text-sm font-black uppercase tracking-widest mb-6 w-fit">
            Start Here
          </div>
          <h1 className="text-6xl md:text-7xl font-black uppercase leading-[0.85] tracking-tighter mb-6">
            Import
            <br />
            <span
              className="text-transparent stroke-white"
              style={{ WebkitTextStroke: "2px white" }}
            >
              Source
            </span>
            <br />
            Data
          </h1>
          <p className="text-gray-400 text-lg max-w-sm leading-relaxed border-l-4 border-bauhaus-red pl-6 mb-8">
            Ingest your tracking plan. The system will parse, validate, and
            prepare it for the workspace.
          </p>

          {/* GTM INGEST BOX */}
          <div className="max-w-lg mb-10 mx-auto">
            <div className="border-2 border-dashed border-gray-600 p-4 rounded bg-white/5 hover:bg-white/10 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-gray-400 flex items-center gap-2">
                  <FileJson className="w-4 h-4" />
                  Optional: Existing GTM
                </span>
                {existingGtm && (
                  <button
                    onClick={handleClearGtm}
                    className="text-gray-500 hover:text-red-400 p-1"
                    title="Clear Data"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              {existingGtm ? (
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-white leading-tight">
                      {existingGtm.fileName}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1">
                      {existingGtm.containerId} • {existingGtm.tagNames.length}{" "}
                      Tags Indexed
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-left">
                  <p className="text-[10px] text-gray-500 mb-3">
                    Upload your current GTM JSON export to enable advanced
                    duplicate detection and AI context.
                  </p>
                  <button
                    onClick={() => gtmFileInputRef.current?.click()}
                    className="w-full bg-white text-bauhaus-black py-2 px-3 text-xs font-bold uppercase hover:bg-bauhaus-yellow transition-colors flex items-center justify-center gap-2"
                  >
                    <Upload className="w-3 h-3" /> Upload .JSON
                  </button>
                  <input
                    type="file"
                    ref={gtmFileInputRef}
                    accept=".json"
                    className="hidden"
                    onChange={handleGtmImport}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fake Terminal at Bottom Left */}
        <div className="mt-auto pt-12 relative z-10 hidden md:block">
          <div className="bg-[#111] border border-gray-700 p-4 font-mono text-xs shadow-2xl opacity-80">
            <div className="flex items-center gap-2 border-b border-gray-700 pb-2 mb-2">
              <Terminal className="w-3 h-3 text-gray-500" />
              <span className="text-gray-500 uppercase">System_Ready</span>
            </div>
            <div className="h-24 overflow-hidden">
              <TerminalLine text="Initializing module..." delay={100} />
              <TerminalLine text="Loading schema validators..." delay={500} />
              <TerminalLine
                text="Connecting to AI Inference Engine..."
                delay={1200}
              />
              <TerminalLine text="Waiting for user input..." delay={2000} />
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL (LIGHT MODE / ACTION) */}
      <div className="w-full md:w-7/12 relative bg-bauhaus-bg flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto">
        {/* Grid Background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        ></div>

        {/* Decor: Corner Marks */}
        <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-bauhaus-black"></div>
        <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-bauhaus-black"></div>

        <div className="relative z-10 w-full max-w-xl">
          {/* The "Machine" Panel */}
          <div className="bg-white border-4 border-bauhaus-black shadow-[12px_12px_0px_0px_#121212] p-8 md:p-10">
            <div className="flex justify-between items-center mb-8 border-b-2 border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <HardDrive className="w-6 h-6 text-bauhaus-blue" />
                <span className="font-black uppercase text-xl">
                  Input Channel
                </span>
              </div>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
              </div>
            </div>

            <UploadStep
              isProcessing={isLoading}
              onUpload={handleFileUpload}
              onUrlSubmit={handleUrlImport}
              onHtmlSubmit={handleHtmlScan}
              error={error}
            />

            {/* Footer Info inside the panel - UPDATED WITH DOWNLOAD LINK */}
            <div className="mt-8 pt-6 border-t-2 border-gray-100 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-400">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                <span className="hidden sm:inline">Status:</span> Idle
              </div>

              {/* DOWNLOAD LINK ADDED HERE */}
              <a 
                  href="https://docs.google.com/spreadsheets/d/1sC5FLTNviwbfeSMiWqPZjr7X_P378FKlPWbTmIL1n3I/edit?usp=sharing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-500 hover:text-bauhaus-blue transition-colors group"
                  title="Download Sample Excel"
              >
                  <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                  <span className="">Template</span>
              </a>

              <div className="flex items-center gap-2">
                {isAiReady ? (
                  <span className="text-bauhaus-blue flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> AI Online
                  </span>
                ) : (
                  <button
                    onClick={() => setView("ai-hub")}
                    className="hover:text-bauhaus-red flex items-center gap-1"
                  >
                    <ZapOff className="w-3 h-3" /> AI Offline
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* External Decor */}
          <div className="mt-8 flex justify-center gap-8 opacity-40">
            <div className="h-2 w-24 bg-bauhaus-black"></div>
            <div className="h-2 w-24 bg-bauhaus-black"></div>
            <div className="h-2 w-24 bg-bauhaus-black"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
