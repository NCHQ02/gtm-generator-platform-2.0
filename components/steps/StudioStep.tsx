
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  EnhancedTrackingRow,
  BuildLog,
  ConfigMap,
  ValidationIssue,
} from "../../lib/types";
import { generateGtmJson } from "../../lib/processor";
import { generateDataLayerSnippet } from "../../lib/generators";
import {
  auditTrackingPlan,
  generateCustomJsVariable,
  generateRegex,
  generateCssSelector,
} from "../../services/ai";
import { validateDuplicates, validateTrackingRow } from "../../lib/validators";
import { Badge } from "../ui/Badge";
import {
  ArrowRight,
  CheckCircle,
  RotateCw,
  Eye,
  EyeOff,
  FileJson,
  Settings,
  X,
  Plus,
  Trash2,
  Search,
  Filter,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  CheckSquare,
  Square,
  Code,
  Copy,
  Check,
  ShieldAlert,
  Sparkles,
  Bot,
  AlertTriangle,
  AlertOctagon,
  ZapOff,
  Lock,
  Wand2,
  Regex,
  MousePointer2,
  Terminal,
  FunctionSquare,
  Loader2,
  Network,
  AlertCircle,
  Undo,
  Redo
} from "lucide-react";
import { useAppStore } from "../../lib/store";
import { useToast } from "../../lib/toast";
import { motion, AnimatePresence } from "framer-motion";
import { AiAssistant } from "../ai/AiAssistant";
import { JsEditorModal } from "../ui/JsEditorModal";
import { useAuth } from "../../contexts/AuthContext";
import { storageService } from "../../services/storage";

// Fix for framer-motion TS issue
const MotionDiv = motion.div as any;

const TRIGGER_OPERATORS = [
  { value: "EQUALS", label: "Equals" },
  { value: "CONTAINS", label: "Contains" },
  { value: "STARTS_WITH", label: "Starts With" },
  { value: "ENDS_WITH", label: "Ends With" },
  { value: "REGEX", label: "Matches Regex" },
  { value: "CSS_SELECTOR", label: "Matches CSS Selector" },
  { value: "DOES_NOT_EQUAL", label: "Does Not Equal" },
  { value: "DOES_NOT_CONTAIN", label: "Does Not Contain" },
];

const COMMON_GTM_VARS = [
  // Pages
  "Page Path",
  "Page URL",
  "Page Hostname",
  "Referrer",
  "Event",
  // Clicks
  "Click Classes",
  "Click ID",
  "Click Target",
  "Click URL",
  "Click Text",
  "Click Element",
  // Forms
  "Form ID",
  "Form Classes",
  "Form Target",
  "Form URL",
  "Form Text",
  "Form Element",
  // Scrolling
  "Scroll Depth Threshold",
  "Scroll Depth Units",
  "Scroll Direction",
  // Videos
  "Video Current Time",
  "Video Duration",
  "Video Percent",
  "Video Provider",
  "Video Status",
  "Video Title",
  "Video Visible",
  // Error
  "Error Message",
  "Error URL",
  "Error Line",
  // History
  "New History Fragment",
  "Old History Fragment",
  "New History State",
  "Old History State",
  "History Source",
  // Utilities
  "Container ID",
  "Container Version",
  "Environment Name",
  "HTML ID",
  "Random Number",
];

interface GlobalCondition {
  id: string; // Internal ID for React keys
  variable: string;
  operator: string;
  value: string;
}

// Custom Combobox Component for Variables
interface VariableComboboxProps {
  value: string;
  onChange: (val: string) => void;
  onBlur: () => void;
  options: string[];
}

const VariableCombobox: React.FC<VariableComboboxProps> = ({
  value,
  onChange,
  onBlur,
  options,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        // We trigger onBlur when clicking outside to ensure save?
        // Actually onBlur is also triggered by input blur, but if we clicked outside, input blurred anyway.
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onBlur]); // Added onBlur to deps

  const handleSelect = (opt: string) => {
    onChange(opt);
    setIsOpen(false);
    onBlur(); // Save on selection
  };

  const showAll = useRef(false);

  const toggleOpen = () => {
    if (!isOpen) {
      showAll.current = true;
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const handleInputChange = (val: string) => {
    showAll.current = false;
    onChange(val);
    setIsOpen(true);
  };

  const displayedOptions = showAll.current
    ? options
    : options.filter((opt) => opt.toLowerCase().includes(value.toLowerCase()));

  return (
    <div className="relative w-1/2" ref={wrapperRef}>
      <div className="flex items-center border border-gray-300 bg-white focus-within:border-bauhaus-black focus-within:ring-1 focus-within:ring-bauhaus-black transition-all group hover:border-gray-400">
        <input
          className="flex-1 p-1.5 text-xs font-bold outline-none peer placeholder:font-normal min-w-0 bg-transparent text-bauhaus-black"
          placeholder="Variable (e.g. Page Hostname)"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onBlur={(e) => {
            // Basic blur handler
            onBlur();
          }}
          onFocus={() => {
            // On focus, show filtered list (or full if empty?)
            showAll.current = false;
            setIsOpen(true);
          }}
        />
        <button
          onClick={toggleOpen}
          tabIndex={-1}
          className="p-1.5 text-gray-400 hover:text-bauhaus-black transition-colors border-l border-transparent hover:bg-gray-100 cursor-pointer"
          type="button"
        >
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 bg-white border-2 border-bauhaus-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] max-h-48 overflow-y-auto mt-1 min-w-[200px]">
          {displayedOptions.length > 0 ? (
            displayedOptions.map((opt) => (
              <button
                key={opt}
                className="w-full text-left px-3 py-2 text-xs font-bold hover:bg-bauhaus-yellow hover:text-bauhaus-black transition-colors border-b border-gray-100 last:border-0 block"
                onClick={() => handleSelect(opt)}
                type="button"
              >
                {opt}
              </button>
            ))
          ) : (
            <div className="px-3 py-2 text-xs text-gray-400 italic">
              No matches
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const StudioStep: React.FC = () => {
  const {
    project,
    history,
    updateRow,
    toggleRow,
    bulkToggleRows,
    updateConfig,
    updateVariable,
    addVariable,
    removeVariable,
    commitBuild,
    setView,
    undo,
    redo
  } = useAppStore();

  const { addToast } = useToast();
  const { userProfile, refreshProfile } = useAuth(); // Access user profile

  const config: ConfigMap = project.currentData?.config || {};
  const rows = project.currentData?.trackingPlan || [];
  const variables = project.currentData?.variables || [];

  const isAiReady = !!project.apiKey;
  const isAuditEnabled = project.aiConfig?.capabilities?.audit;
  const isCodeEnabled = project.aiConfig?.capabilities?.code;

  // --- STATE ---
  const [isBuilding, setIsBuilding] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAiToolbox, setShowAiToolbox] = useState(false);

  // Snippet Modal State
  const [snippetRow, setSnippetRow] = useState<EnhancedTrackingRow | null>(
    null
  );
  // Logic Inspector State (New)
  const [logicRow, setLogicRow] = useState<EnhancedTrackingRow | null>(null);

  // Global Conditions State
  const [globalConditions, setGlobalConditions] = useState<GlobalCondition[]>(
    []
  );

  // Use ref to track current state for comparison in useEffect without adding dependency
  const globalConditionsRef = useRef(globalConditions);

  // JS Editor State
  const [editingVarIndex, setEditingVarIndex] = useState<number | null>(null);

  // Table Management State
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "valid" | "error" | "active" | "inactive"
  >("all");
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  }>({ key: "status", direction: "asc" });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // AI State
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResults, setAuditResults] = useState<string[] | null>(null);

  const [isGeneratingVar, setIsGeneratingVar] = useState(false);
  const [varPrompt, setVarPrompt] = useState("");
  const [showVarGen, setShowVarGen] = useState(false);

  // Toolbox State
  const [toolTab, setToolTab] = useState<"regex" | "css">("regex");
  const [toolInput, setToolInput] = useState("");
  const [toolResult, setToolResult] = useState("");
  const [isToolLoading, setIsToolLoading] = useState(false);

  // Keyboard Shortcuts for Undo/Redo
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
              if (e.shiftKey) {
                  // Redo: Ctrl+Shift+Z
                  e.preventDefault();
                  redo();
              } else {
                  // Undo: Ctrl+Z
                  e.preventDefault();
                  undo();
              }
          }
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
              // Redo: Ctrl+Y
              e.preventDefault();
              redo();
          }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Keep ref synced with state
  useEffect(() => {
    globalConditionsRef.current = globalConditions;
  }, [globalConditions]);

  // --- EFFECT: Load Global Conditions from Config ---
  // Only depend on the specific string value to reduce renders
  const globalConfigStr = config["_globalConditions"];

  useEffect(() => {
    if (globalConfigStr) {
      try {
        // PREVENT RE-RENDER LOOP:
        // If the incoming config string is identical to what we already have in local state,
        // do not update state. This prevents the dropdown from closing on blur/save.
        const currentStr = JSON.stringify(globalConditionsRef.current);
        if (globalConfigStr === currentStr) return;

        const parsed = JSON.parse(globalConfigStr);
        // Ensure they have IDs for React mapping
        setGlobalConditions(
          parsed.map((c: any) => ({
            ...c,
            id: c.id || Math.random().toString(36).substring(7),
          }))
        );
      } catch (e) {
        // Do not reset on error to avoid losing work
        console.error("Failed to parse global conditions", e);
      }
    }
  }, [globalConfigStr]);

  // Save Global Conditions to Config
  const saveGlobalConditions = (newConditions: GlobalCondition[]) => {
    // We save WITH IDs to ensure stability if we reload, though typically GTM ignores extra fields
    updateConfig("_globalConditions", JSON.stringify(newConditions));
  };

  const addGlobalCondition = () => {
    const newCond = {
      id: Math.random().toString(36).substring(7),
      variable: "Page Hostname",
      operator: "EQUALS",
      value: "",
    };
    const updated = [...globalConditions, newCond];
    setGlobalConditions(updated);
    saveGlobalConditions(updated);
  };

  const removeGlobalCondition = (id: string) => {
    const updated = globalConditions.filter((c) => c.id !== id);
    setGlobalConditions(updated);
    saveGlobalConditions(updated);
  };

  // Only update local state to avoid re-rendering parent causing input focus loss
  const updateGlobalCondition = (
    id: string,
    field: keyof GlobalCondition,
    value: string
  ) => {
    setGlobalConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  // Commit changes to global config on Blur
  const handleConditionBlur = () => {
    saveGlobalConditions(globalConditions);
  };

  // --- VALIDATION & DERIVED DATA ---
  const duplicateIssuesMap = useMemo(() => {
    const existingTags = project.existingContainer?.tagNames || [];
    return validateDuplicates(rows, existingTags);
  }, [rows, project.existingContainer]);

  const rowIssuesMap = useMemo(() => {
    const map = new Map<string, ValidationIssue[]>();
    rows.forEach((row) => {
      map.set(row.id, validateTrackingRow(row));
    });
    return map;
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const localIssues = rowIssuesMap.get(row.id) || [];
      const hasLocalErrors = localIssues.some((i) => i.severity === "error");
      const hasGlobalErrors = duplicateIssuesMap[row.id]?.some(
        (i) => i.severity === "error"
      );
      const isEffectiveValid = !hasLocalErrors && !hasGlobalErrors;

      if (filterStatus === "valid" && (!isEffectiveValid || !row.isActive))
        return false;
      if (filterStatus === "error" && (isEffectiveValid || !row.isActive))
        return false;
      if (filterStatus === "active" && !row.isActive) return false;
      if (filterStatus === "inactive" && row.isActive) return false;

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const eventName = (row["Event Name GA4"] || "").toLowerCase();
        const tagName = (
          row["Tag Name in Google Tag Manager"] || ""
        ).toLowerCase();
        const triggerName = (
          row["Trigger Name in Google Tag Manager"] || ""
        ).toLowerCase();
        const event = (row["event"] || "").toLowerCase();

        return (
          eventName.includes(term) ||
          tagName.includes(term) ||
          triggerName.includes(term) ||
          event.includes(term)
        );
      }
      return true;
    });
  }, [rows, filterStatus, searchTerm, duplicateIssuesMap, rowIssuesMap]);

  const processedRows = useMemo(() => {
    const sorted = [...filteredRows];
    sorted.sort((a, b) => {
      let valA: any = a[sortConfig.key as keyof EnhancedTrackingRow] || "";
      let valB: any = b[sortConfig.key as keyof EnhancedTrackingRow] || "";

      if (sortConfig.key === "status") {
        const issuesA = rowIssuesMap.get(a.id) || [];
        const issuesB = rowIssuesMap.get(b.id) || [];
        const validA = !issuesA.some((i) => i.severity === "error");
        const validB = !issuesB.some((i) => i.severity === "error");

        valA = a.isActive ? (validA ? 2 : 1) : 0;
        valB = b.isActive ? (validB ? 2 : 1) : 0;
      } else if (sortConfig.key === "active") {
        valA = a.isActive ? 1 : 0;
        valB = b.isActive ? 1 : 0;
      }

      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredRows, sortConfig, rowIssuesMap]);

  const previewResult = useMemo(() => {
    return generateGtmJson(
      { config, variables, trackingPlan: rows },
      "Live Preview"
    );
  }, [config, variables, rows]);

  const totalErrors = useMemo(() => {
    let count = 0;
    rows.forEach((r) => {
      if (!r.isActive) return;
      const localIssues = rowIssuesMap.get(r.id) || [];
      const localErrors =
        localIssues.filter((i) => i.severity === "error").length || 0;
      const globalErrors =
        duplicateIssuesMap[r.id]?.filter((i) => i.severity === "error")
          .length || 0;
      if (localErrors + globalErrors > 0) count++;
    });
    return count;
  }, [rows, duplicateIssuesMap, rowIssuesMap]);

  // --- HANDLERS ---
  const handleSort = (key: string) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleSelectAll = () => {
    if (selectedIds.size === processedRows.length && processedRows.length > 0) {
      setSelectedIds(new Set());
    } else {
      const allIds = new Set(processedRows.map((r) => r.id));
      setSelectedIds(allIds);
    }
  };

  const handleSelectRow = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkAction = (action: "activate" | "deactivate") => {
    bulkToggleRows(Array.from(selectedIds), action === "activate");
    setSelectedIds(new Set());
    addToast({
      type: "success",
      title: "Bulk Action Complete",
      message: `${action === "activate" ? "Activated" : "Deactivated"} ${
        selectedIds.size
      } rows.`,
    });
  };

  const handleGenerate = async () => {
    setIsBuilding(true);

    // 1. CHECK USAGE LIMITS
    if (userProfile) {
      const limit = userProfile.limits.maxProjects;
      const used = userProfile.usage.projectsCount;

      if (limit !== -1 && used >= limit) {
        addToast({
          type: "error",
          title: "Limit Reached",
          message: `You have reached your limit of ${limit} generations. Contact Admin for upgrade.`,
        });
        setIsBuilding(false);
        return;
      }
    }

    // Delay for UX
    await new Promise((resolve) => setTimeout(resolve, 600));

    const result = generateGtmJson(
      { config, variables, trackingPlan: rows },
      "Workspace Build"
    );

    if (result.success && result.json) {
      // Snapshot Source Info
      const source = useAppStore.getState().project.source;

      const log: BuildLog = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        generatedAt: new Date().toISOString(),
        version: result.version,
        status: "success",
        fileName: result.fileName,
        stats: result.stats,
        generatedTags: result.stats.tags,
        skippedRows: result.stats.skipped,
        jsonSnapshot: JSON.stringify(result.json, null, 2),
        errors: result.errors || [],
        // Capture Source Info
        sourceType: source?.type,
        sourceName: source?.name,
        sourceUrl: source?.url,
      };

      // 2. SUCCESS - INCREMENT & COMMIT
      try {
        await storageService.incrementUserUsage();
        commitBuild(log);
        refreshProfile(); // Refresh usage stats in UI

        addToast({
          type: "success",
          title: "Build Successful",
          message:
            "Your GTM JSON container has been generated and saved to history.",
        });

        // --- CRITICAL: NAVIGATE TO RESULT VIEW ---
        setView("result");
      } catch (e) {
        addToast({
          type: "error",
          title: "Save Failed",
          message: "Could not update usage stats.",
        });
      }
    } else {
      addToast({
        type: "error",
        title: "Build Failed",
        message: "There were errors validating your configuration.",
      });
    }
    setIsBuilding(false);
  };

  const handleAudit = async () => {
    if (!isAiReady) {
      addToast({
        type: "warning",
        title: "AI Not Configured",
        message: "Please set up your Gemini API Key in AI Central.",
      });
      setView("ai-hub");
      return;
    }

    if (!isAuditEnabled) {
      addToast({
        type: "error",
        title: "Capability Disabled",
        message: "Smart Audit is disabled in AI Central.",
      });
      return;
    }

    setIsAuditing(true);
    setAuditResults(null);
    try {
      const results = await auditTrackingPlan(rows);
      setAuditResults(results);
      if (results.length === 0) {
        addToast({
          type: "success",
          title: "AI Audit Complete",
          message: "No issues found!",
        });
      }
    } catch (e) {
      addToast({
        type: "error",
        title: "Audit Failed",
        message: "Could not reach AI service.",
      });
    } finally {
      setIsAuditing(false);
    }
  };

  const handleToolRun = async () => {
    if (!toolInput.trim()) return;
    setIsToolLoading(true);
    setToolResult("");
    try {
      let res = "";
      if (toolTab === "regex") {
        res = await generateRegex(toolInput);
      } else {
        res = await generateCssSelector(toolInput);
      }
      setToolResult(res);
    } catch (e) {
      setToolResult("Error processing request. Check API Key.");
    } finally {
      setIsToolLoading(false);
    }
  };

  const handleGenerateVariable = async () => {
    if (!isAiReady) {
      addToast({
        type: "warning",
        title: "AI Not Configured",
        message: "Please set up your Gemini API Key in AI Central.",
      });
      setView("ai-hub");
      return;
    }

    if (!isCodeEnabled) {
      addToast({
        type: "error",
        title: "Capability Disabled",
        message: "Code Generation is disabled in AI Central.",
      });
      return;
    }

    if (!varPrompt.trim()) return;
    setIsGeneratingVar(true);
    try {
      const code = await generateCustomJsVariable(varPrompt);

      addVariable();
      setTimeout(() => {
        const lastIdx =
          useAppStore.getState().project.currentData!.variables.length - 1;
        updateVariable(lastIdx, "name", "AI_Generated_Var");
        updateVariable(lastIdx, "type", "Custom JavaScript");
        updateVariable(lastIdx, "value", code);
      }, 100);

      setShowVarGen(false);
      setVarPrompt("");
      addToast({
        type: "success",
        title: "Code Generated",
        message: "New Custom JS variable added.",
      });
    } catch (e) {
      addToast({
        type: "error",
        title: "Generation Failed",
        message: "Try again.",
      });
    } finally {
      setIsGeneratingVar(false);
    }
  };

  const handleViewSnippet = (row: EnhancedTrackingRow) => {
    setSnippetRow(row);
  };

  const handleViewLogic = (row: EnhancedTrackingRow) => {
    setLogicRow(row);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast({
      type: "info",
      title: "Copied to Clipboard",
      message: "The code snippet is ready to paste.",
      duration: 2000,
    });
  };

  const activeCount = rows.filter((r) => r.isActive).length;

  return (
    <div className="flex h-full flex-col bg-bauhaus-bg overflow-hidden relative">
      {/* AI Assistant Floating Widget */}
      <AiAssistant />

      {/* --- CONTENT WRAPPER --- */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* --- MODALS --- */}

        {/* JS PLAYGROUND MODAL */}
        <AnimatePresence>
          {editingVarIndex !== null && (
            <JsEditorModal
              initialCode={variables[editingVarIndex].value}
              variableName={variables[editingVarIndex].name}
              onClose={() => setEditingVarIndex(null)}
              onSave={(newCode) =>
                updateVariable(editingVarIndex, "value", newCode)
              }
            />
          )}
        </AnimatePresence>

        {/* LOGIC INSPECTOR MODAL */}
        <AnimatePresence>
          {logicRow && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-8">
              <MotionDiv
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white w-full max-w-xl border-4 border-bauhaus-black shadow-[16px_16px_0px_0px_#f0c020] flex flex-col"
              >
                <div className="bg-bauhaus-black text-white px-6 py-4 flex justify-between items-center border-b-4 border-bauhaus-black">
                  <div className="flex items-center gap-3">
                    <Network className="w-6 h-6 text-bauhaus-yellow" />
                    <div>
                      <h3 className="font-black uppercase tracking-wide text-lg">
                        Trigger Logic
                      </h3>
                      <p className="text-[10px] opacity-70 font-mono">
                        Verifying internal conditions
                      </p>
                    </div>
                  </div>
                  <button onClick={() => setLogicRow(null)}>
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6 bg-gray-50 flex-1">
                  <div className="space-y-4">
                    {/* Base Event */}
                    <div className="bg-white border-2 border-bauhaus-black p-3 shadow-hard-sm flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-bauhaus-black text-white px-2 py-1 text-xs font-bold uppercase">
                          Variable
                        </div>
                        <span className="font-mono text-sm font-bold text-gray-700">
                          _event
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="info">EQUALS</Badge>
                        <span className="font-mono text-sm font-bold bg-blue-50 px-2 py-1 border border-blue-200">
                          {logicRow["event"]}
                        </span>
                      </div>
                    </div>

                    {/* Conditional Parameters */}
                    {logicRow["eventCategory"] && (
                      <div className="bg-white border-2 border-bauhaus-black p-3 shadow-hard-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-gray-200 text-gray-600 px-2 py-1 text-xs font-bold uppercase">
                            DataLayer
                          </div>
                          <span className="font-mono text-sm font-bold text-gray-700">
                            eventCategory
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="info">
                            {config["Trigger Op: eventCategory"] || "EQUALS"}
                          </Badge>
                          <span className="font-mono text-sm font-bold bg-gray-50 px-2 py-1 border border-gray-200">
                            {logicRow["eventCategory"]}
                          </span>
                        </div>
                      </div>
                    )}

                    {logicRow["eventAction"] && (
                      <div className="bg-white border-2 border-bauhaus-black p-3 shadow-hard-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-gray-200 text-gray-600 px-2 py-1 text-xs font-bold uppercase">
                            DataLayer
                          </div>
                          <span className="font-mono text-sm font-bold text-gray-700">
                            eventAction
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="info">
                            {config["Trigger Op: eventAction"] || "EQUALS"}
                          </Badge>
                          <span className="font-mono text-sm font-bold bg-gray-50 px-2 py-1 border border-gray-200">
                            {logicRow["eventAction"]}
                          </span>
                        </div>
                      </div>
                    )}

                    {logicRow["eventLabel"] && (
                      <div className="bg-white border-2 border-bauhaus-black p-3 shadow-hard-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-gray-200 text-gray-600 px-2 py-1 text-xs font-bold uppercase">
                            DataLayer
                          </div>
                          <span className="font-mono text-sm font-bold text-gray-700">
                            eventLabel
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="info">
                            {config["Trigger Op: eventLabel"] || "EQUALS"}
                          </Badge>
                          <span className="font-mono text-sm font-bold bg-gray-50 px-2 py-1 border border-gray-200">
                            {logicRow["eventLabel"]}
                          </span>
                        </div>
                      </div>
                    )}

                    {logicRow["Page Path"] && (
                      <div className="bg-white border-2 border-bauhaus-black p-3 shadow-hard-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-bauhaus-yellow text-bauhaus-black px-2 py-1 text-xs font-bold uppercase">
                            Built-In
                          </div>
                          <span className="font-mono text-sm font-bold text-gray-700">
                            Page Path
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="warning">
                            {config["Trigger Op: Page Path"] || "CONTAINS"}
                          </Badge>
                          <span className="font-mono text-sm font-bold bg-yellow-50 px-2 py-1 border border-yellow-200">
                            {logicRow["Page Path"]}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* GLOBAL CONDITIONS PREVIEW */}
                    {globalConditions.length > 0 && (
                      <>
                        <div className="flex items-center gap-2 mt-4 mb-2">
                          <div className="h-px bg-gray-300 flex-1"></div>
                          <span className="text-[10px] font-bold uppercase text-gray-400">
                            Global Conditions
                          </span>
                          <div className="h-px bg-gray-300 flex-1"></div>
                        </div>
                        {globalConditions.map((cond, idx) => (
                          <div
                            key={idx}
                            className="bg-white border-2 border-purple-200 p-3 shadow-hard-sm flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <div className="bg-purple-100 text-purple-700 px-2 py-1 text-xs font-bold uppercase">
                                Global
                              </div>
                              <span
                                className="font-mono text-sm font-bold text-gray-700 truncate max-w-[120px]"
                                title={cond.variable}
                              >
                                {cond.variable}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge variant="neutral">{cond.operator}</Badge>
                              <span
                                className="font-mono text-sm font-bold bg-purple-50 px-2 py-1 border border-purple-100 truncate max-w-[120px]"
                                title={cond.value}
                              >
                                {cond.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  <div className="mt-6 flex items-start gap-2 text-xs text-gray-500 bg-white p-3 border border-gray-200">
                    <AlertCircle className="w-4 h-4 shrink-0 text-bauhaus-blue" />
                    <p>
                      These conditions are combined with <strong>AND</strong>{" "}
                      logic. The trigger will only fire if ALL conditions match.
                    </p>
                  </div>
                </div>
              </MotionDiv>
            </div>
          )}
        </AnimatePresence>

        {/* AI TOOLBOX MODAL */}
        <AnimatePresence>
          {showAiToolbox && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-8">
              <MotionDiv
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white w-full max-w-lg border-4 border-bauhaus-black shadow-hard-lg flex flex-col"
              >
                <div className="bg-bauhaus-black text-white px-6 py-4 flex justify-between items-center">
                  <h3 className="font-black uppercase flex items-center gap-2 text-lg">
                    <Wand2 className="w-5 h-5 text-bauhaus-yellow" /> AI Toolbox
                  </h3>
                  <button onClick={() => setShowAiToolbox(false)}>
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex border-b-4 border-bauhaus-black">
                  <button
                    onClick={() => {
                      setToolTab("regex");
                      setToolResult("");
                    }}
                    className={`flex-1 py-3 font-bold uppercase text-sm ${
                      toolTab === "regex"
                        ? "bg-bauhaus-yellow text-bauhaus-black"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    Regex Gen
                  </button>
                  <button
                    onClick={() => {
                      setToolTab("css");
                      setToolResult("");
                    }}
                    className={`flex-1 py-3 font-bold uppercase text-sm ${
                      toolTab === "css"
                        ? "bg-bauhaus-blue text-white"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    CSS Selector
                  </button>
                </div>

                <div className="p-6 flex-1">
                  <label className="block text-xs font-bold uppercase mb-2">
                    {toolTab === "regex"
                      ? "Describe the pattern:"
                      : "Paste HTML snippet:"}
                  </label>
                  <textarea
                    className="w-full border-2 border-bauhaus-black p-3 font-mono text-sm h-32 resize-none mb-4 focus:bg-gray-50 outline-none"
                    placeholder={
                      toolTab === "regex"
                        ? "e.g. Match URL containing 'checkout' or 'pay'"
                        : "<button id='btn-123' class='primary'>Click Me</button>"
                    }
                    value={toolInput}
                    onChange={(e) => setToolInput(e.target.value)}
                  />

                  <button
                    onClick={handleToolRun}
                    disabled={isToolLoading || !toolInput}
                    className="w-full bg-bauhaus-black text-white py-3 font-bold uppercase flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-50"
                  >
                    {isToolLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Generate"
                    )}
                  </button>

                  {toolResult && (
                    <div className="mt-6">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold uppercase text-green-700">
                          Result
                        </span>
                        <button
                          onClick={() => copyToClipboard(toolResult)}
                          className="text-xs text-blue-600 underline"
                        >
                          Copy
                        </button>
                      </div>
                      <div className="bg-[#1e1e1e] text-green-400 p-3 font-mono text-sm border-2 border-bauhaus-black break-all">
                        {toolResult}
                      </div>
                    </div>
                  )}
                </div>
              </MotionDiv>
            </div>
          )}
        </AnimatePresence>

        {/* Audit Results Modal */}
        {auditResults !== null && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-8">
            <div className="bg-white max-w-lg w-full border-4 border-bauhaus-black shadow-hard">
              <div className="bg-bauhaus-black text-white px-6 py-4 flex justify-between items-center">
                <h3 className="font-bold uppercase flex items-center gap-2">
                  <Bot className="w-5 h-5" /> AI Audit Report
                </h3>
                <button onClick={() => setAuditResults(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 max-h-[60vh] overflow-y-auto">
                {auditResults.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h4 className="font-bold text-xl">Perfect!</h4>
                    <p className="text-gray-500">
                      No logical issues found in sample.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {auditResults.map((warn, i) => (
                      <li
                        key={i}
                        className="bg-yellow-50 p-3 border-l-4 border-bauhaus-yellow text-sm font-medium"
                      >
                        {warn}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="p-4 border-t-2 border-gray-100 flex justify-end">
                <button
                  onClick={() => setAuditResults(null)}
                  className="px-4 py-2 font-bold uppercase bg-bauhaus-black text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live Code Preview Modal */}
        {showPreview && (
          <div className="absolute inset-0 z-50 bg-white/50 backdrop-blur-sm flex items-center justify-center p-8">
            <div className="bg-white w-full max-w-5xl h-full max-h-[90vh] border-4 border-bauhaus-black shadow-hard-lg flex flex-col">
              <div className="bg-bauhaus-black text-white px-6 py-4 flex items-center justify-between border-b-4 border-bauhaus-black">
                <div className="flex items-center gap-3">
                  <FileJson className="w-6 h-6 text-bauhaus-yellow" />
                  <h3 className="text-2xl font-black uppercase tracking-wide">
                    Live Code Preview
                  </h3>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="bg-bauhaus-red border-2 border-white p-1 hover:scale-110 transition-transform"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-auto bg-bauhaus-bg">
                {previewResult.success && previewResult.json ? (
                  <div className="border-2 border-bauhaus-black bg-white p-6 shadow-hard-sm">
                    <pre className="text-xs font-mono font-medium leading-relaxed">
                      <code>{JSON.stringify(previewResult.json, null, 2)}</code>
                    </pre>
                  </div>
                ) : (
                  <div className="bg-bauhaus-red text-white p-4 font-bold border-2 border-bauhaus-black m-6">
                    Preview Error: {previewResult.errors.join(", ")}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Code Snippet Modal */}
        <AnimatePresence>
          {snippetRow && (
            <div className="absolute inset-0 z-50 bg-bauhaus-black/80 backdrop-blur-sm flex items-center justify-center p-8">
              <MotionDiv
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-bauhaus-bg w-full max-w-2xl border-4 border-bauhaus-black shadow-[16px_16px_0px_0px_#f0c020] flex flex-col"
              >
                <div className="bg-bauhaus-black text-white px-6 py-4 flex items-center justify-between border-b-4 border-bauhaus-black">
                  <div className="flex items-center gap-3">
                    <Code className="w-6 h-6 text-bauhaus-yellow" />
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-wide">
                        Data Layer Snippet
                      </h3>
                      <p className="text-xs font-mono opacity-70 mt-1">
                        Implement this code on your website
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSnippetRow(null)}
                    className="text-white hover:text-bauhaus-red transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-8">
                  <div className="bg-[#1e1e1e] border-4 border-bauhaus-black p-6 relative group shadow-hard">
                    <pre className="text-sm font-mono text-green-400 whitespace-pre-wrap leading-relaxed">
                      <code>{generateDataLayerSnippet(snippetRow)}</code>
                    </pre>

                    <button
                      onClick={() =>
                        copyToClipboard(generateDataLayerSnippet(snippetRow))
                      }
                      className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded hover:bg-white hover:text-bauhaus-black transition-all border border-white/20 hover:border-white"
                      title="Copy to clipboard"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-6 flex items-start gap-3 bg-blue-50 border-2 border-bauhaus-blue p-4 text-bauhaus-blue text-sm font-medium">
                    <div className="mt-0.5">
                      <div className="w-4 h-4 rounded-full bg-bauhaus-blue text-white flex items-center justify-center text-[10px] font-bold">
                        i
                      </div>
                    </div>
                    <p>
                      This snippet pushes the{" "}
                      <strong>{snippetRow.event}</strong> event to the data
                      layer. It includes a safety check to initialize dataLayer
                      if it doesn't exist.
                    </p>
                  </div>
                </div>

                <div className="p-6 border-t-4 border-bauhaus-black bg-white flex justify-end">
                  <button
                    onClick={() => setSnippetRow(null)}
                    className="px-6 py-3 font-bold uppercase bg-bauhaus-black text-white border-2 border-bauhaus-black hover:bg-bauhaus-yellow hover:text-bauhaus-black transition-colors"
                  >
                    Done
                  </button>
                </div>
              </MotionDiv>
            </div>
          )}
        </AnimatePresence>

        {/* 1. TOP BAR */}
        <div className="px-8 py-6 bg-white border-b-4 border-bauhaus-black flex items-center justify-between shrink-0 relative z-20">
          <div>
            <h2 className="text-4xl font-black text-bauhaus-black uppercase tracking-tighter">
              Data Studio
            </h2>
            <div className="flex items-center gap-4 mt-2 font-bold text-sm uppercase tracking-wide">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-bauhaus-blue rounded-full border border-bauhaus-black"></div>
                <span>{activeCount} Active</span>
              </div>
              {totalErrors > 0 ? (
                <div className="flex items-center gap-2 text-bauhaus-red">
                  <AlertOctagon className="w-4 h-4" />
                  <span>{totalErrors} Blocking Errors</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  <span>Valid Config</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* TOOLBOX BUTTON */}
            {isAiReady && (
              <button
                onClick={() => setShowAiToolbox(true)}
                className="flex items-center gap-2 px-4 py-2 font-bold uppercase border-2 border-bauhaus-black shadow-hard-sm hover:shadow-none hover:translate-y-[2px] hover:translate-x-[2px] transition-all bg-white text-bauhaus-black"
                title="AI Utilities (Regex, CSS Selectors)"
              >
                <Wand2 className="w-4 h-4 text-bauhaus-blue" /> Toolbox
              </button>
            )}

            <button
              onClick={handleAudit}
              disabled={!isAiReady || !isAuditEnabled}
              className={`
                  flex items-center gap-2 px-4 py-2 font-black uppercase border-2 border-bauhaus-black shadow-hard-sm transition-all
                  ${
                    isAiReady && isAuditEnabled
                      ? "bg-bauhaus-black text-white hover:translate-y-1 hover:shadow-none"
                      : "bg-gray-200 text-gray-500 cursor-not-allowed hover:bg-gray-200"
                  }
               `}
              title={
                !isAiReady
                  ? "AI Not Configured"
                  : !isAuditEnabled
                  ? "Audit Disabled in Settings"
                  : "Start AI Audit"
              }
            >
              {isAuditing ? (
                <RotateCw className="w-4 h-4 animate-spin" />
              ) : isAiReady && isAuditEnabled ? (
                <ShieldAlert className="w-4 h-4 text-bauhaus-yellow" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              {isAiReady ? "AI Audit" : "AI Offline"}
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`
                flex items-center gap-2 px-4 py-2 font-bold uppercase border-2 border-bauhaus-black shadow-hard-sm transition-all
                ${
                  showSettings
                    ? "bg-bauhaus-black text-bauhaus-yellow translate-x-[2px] translate-y-[2px] shadow-none"
                    : "bg-white text-bauhaus-black hover:-translate-y-1 hover:shadow-hard"
                }
              `}
            >
              <Settings className="w-4 h-4" />
              Config
            </button>

            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-2 px-4 py-2 font-bold uppercase bg-white border-2 border-bauhaus-black shadow-hard-sm hover:-translate-y-1 hover:shadow-hard transition-all text-bauhaus-black"
            >
              {showPreview ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              Preview
            </button>

            <button
              onClick={handleGenerate}
              disabled={totalErrors > 0 || isBuilding}
              title={
                totalErrors > 0
                  ? "Fix all blocking errors to generate"
                  : "Generate GTM Container"
              }
              className={`
                 flex items-center gap-2 px-6 py-2 font-black uppercase text-white border-2 border-bauhaus-black shadow-hard transition-all
                 ${
                   totalErrors > 0
                     ? "bg-gray-400 cursor-not-allowed shadow-none"
                     : "bg-bauhaus-blue hover:bg-blue-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                 }
              `}
            >
              {isBuilding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              Generate
            </button>
          </div>
        </div>

        {/* 2. SETTINGS DRAWER */}
        {showSettings && (
          <div className="border-b-4 border-bauhaus-black bg-bauhaus-yellow p-8 animate-in slide-in-from-top-4 relative z-30 shadow-2xl overflow-y-auto max-h-[80vh]">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                {/* General Config */}
                <div className="bg-white border-4 border-bauhaus-black p-6 shadow-hard">
                  <h3 className="text-xl font-black uppercase mb-6 bg-bauhaus-black text-white inline-block px-2">
                    Global Config
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(config)
                      .filter(
                        ([k]) =>
                          !k.startsWith("Trigger Op") &&
                          k !== "_globalConditions"
                      )
                      .map(([key, value]) => (
                        <div key={key}>
                          <label className="block text-xs font-bold uppercase mb-1 text-bauhaus-black">
                            {key}
                          </label>
                          <input
                            className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black px-3 py-2 font-mono text-sm focus:bg-blue-50 focus:outline-none placeholder:text-gray-400"
                            value={value}
                            onChange={(e) => updateConfig(key, e.target.value)}
                          />
                        </div>
                      ))}
                  </div>
                </div>

                {/* Trigger Logic Config */}
                <div className="bg-white border-4 border-bauhaus-black p-6 shadow-hard">
                  <h3 className="text-xl font-black uppercase mb-6 bg-bauhaus-blue text-white inline-block px-2">
                    Trigger Logic
                  </h3>

                  {/* Standard Logic Mappings */}
                  <div className="space-y-4 mb-8">
                    {Object.keys(config)
                      .filter((k) => k.startsWith("Trigger Op"))
                      .map((key) => (
                        <div key={key}>
                          <label className="block text-xs font-bold uppercase mb-1 text-bauhaus-black">
                            {key.replace("Trigger Op: ", "")} Operator
                          </label>
                          <select
                            className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black px-3 py-2 font-bold text-sm focus:bg-yellow-50 focus:outline-none cursor-pointer"
                            value={config[key]}
                            onChange={(e) => updateConfig(key, e.target.value)}
                          >
                            {TRIGGER_OPERATORS.map((op) => (
                              <option key={op.value} value={op.value}>
                                {op.label} ({op.value})
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                  </div>

                  {/* Custom Global Conditions */}
                  <div className="border-t-2 border-gray-200 pt-6">
                    <h4 className="font-bold uppercase text-sm mb-4 flex items-center justify-between">
                      <span>Global Conditions</span>
                      <span className="text-[10px] bg-gray-100 px-2 py-1 text-gray-500 rounded">
                        Apply to ALL Triggers
                      </span>
                    </h4>

                    <div className="space-y-3 mb-4">
                      {globalConditions.map((cond) => (
                        <div
                          key={cond.id}
                          className="flex gap-2 items-start bg-gray-50 p-2 border border-gray-200 group hover:border-bauhaus-black hover:shadow-sm transition-all"
                        >
                          <div className="flex-1 space-y-2">
                            <div className="flex gap-2">
                              <VariableCombobox
                                value={cond.variable}
                                onChange={(val) =>
                                  updateGlobalCondition(
                                    cond.id,
                                    "variable",
                                    val
                                  )
                                }
                                onBlur={handleConditionBlur}
                                options={COMMON_GTM_VARS}
                              />
                              <select
                                className="w-1/2 p-1.5 border border-gray-300 text-xs focus:border-bauhaus-black outline-none bg-white"
                                value={cond.operator}
                                onChange={(e) =>
                                  updateGlobalCondition(
                                    cond.id,
                                    "operator",
                                    e.target.value
                                  )
                                }
                                onBlur={handleConditionBlur}
                              >
                                {TRIGGER_OPERATORS.map((op) => (
                                  <option key={op.value} value={op.value}>
                                    {op.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <input
                              className="w-full p-1.5 border border-gray-300 text-xs font-mono focus:border-bauhaus-black outline-none placeholder:font-normal"
                              placeholder="Value to match..."
                              value={cond.value}
                              onChange={(e) =>
                                updateGlobalCondition(
                                  cond.id,
                                  "value",
                                  e.target.value
                                )
                              }
                              onBlur={handleConditionBlur}
                            />
                          </div>
                          <button
                            onClick={() => removeGlobalCondition(cond.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Remove Condition"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}

                      {globalConditions.length === 0 && (
                        <div className="text-center py-4 text-xs text-gray-400 italic border-2 border-dashed border-gray-200">
                          No global conditions set.
                        </div>
                      )}
                    </div>

                    <button
                      onClick={addGlobalCondition}
                      className="w-full py-2 border-2 border-dashed border-bauhaus-black text-xs font-bold uppercase hover:bg-bauhaus-bg transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-3 h-3" /> Add Global Condition
                    </button>

                    <datalist id="gtm-vars">
                      {COMMON_GTM_VARS.map((v) => (
                        <option key={v} value={v} />
                      ))}
                    </datalist>
                  </div>

                  <div className="mt-4 bg-gray-50 border-2 border-gray-200 p-3 flex gap-2 items-start text-[10px] text-gray-500">
                    <Network className="w-4 h-4 shrink-0" />
                    <p>
                      Changing these settings updates all triggers immediately.
                    </p>
                  </div>
                </div>
              </div>

              {/* Variables Config */}
              <div className="bg-white border-4 border-bauhaus-black p-6 shadow-hard flex flex-col relative h-full max-h-[600px]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black uppercase bg-bauhaus-red text-white inline-block px-2">
                    Variables
                  </h3>
                  <button
                    onClick={() => setShowVarGen(!showVarGen)}
                    disabled={!isAiReady || !isCodeEnabled}
                    className={`
                            flex items-center gap-1 text-xs font-black uppercase px-2 py-1 border transition-colors
                            ${
                              isAiReady && isCodeEnabled
                                ? "bg-bauhaus-black text-bauhaus-yellow border-bauhaus-black hover:bg-white hover:text-bauhaus-black"
                                : "bg-gray-200 text-gray-500 border-gray-300 cursor-not-allowed"
                            }
                        `}
                    title={
                      !isAiReady
                        ? "AI Offline"
                        : !isCodeEnabled
                        ? "Code Gen Disabled"
                        : "Use AI to write code"
                    }
                  >
                    {isAiReady && isCodeEnabled ? (
                      <Sparkles className="w-3 h-3" />
                    ) : (
                      <Lock className="w-3 h-3" />
                    )}
                    AI Magic
                  </button>
                </div>

                {/* AI Generator Input */}
                {showVarGen && (
                  <div className="mb-4 bg-gray-100 p-3 border-2 border-bauhaus-black">
                    <label className="text-xs font-bold uppercase mb-1 block">
                      Describe Logic
                    </label>
                    <div className="flex gap-2">
                      <input
                        className="flex-1 border-2 border-bauhaus-black p-2 text-sm font-mono"
                        placeholder="e.g. Return value of cookie 'user_id'"
                        value={varPrompt}
                        onChange={(e) => setVarPrompt(e.target.value)}
                      />
                      <button
                        onClick={handleGenerateVariable}
                        disabled={isGeneratingVar}
                        className="bg-bauhaus-blue text-white px-3 font-bold uppercase border-2 border-bauhaus-black hover:bg-blue-600"
                      >
                        {isGeneratingVar ? (
                          <RotateCw className="w-4 h-4 animate-spin" />
                        ) : (
                          "Gen"
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex-1 space-y-3 mb-4 overflow-y-auto pr-2">
                  {variables.map((v, idx) => {
                    const isCustomJS = v.type === "Custom JavaScript";
                    return (
                      <div
                        key={idx}
                        className="flex flex-col gap-2 p-3 border-2 border-gray-100 bg-gray-50 hover:border-bauhaus-black transition-colors"
                      >
                        {/* Top Row: Name and Type */}
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                              Variable Name
                            </label>
                            <input
                              className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black px-2 py-1 text-sm font-bold placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:bg-blue-50"
                              placeholder="VARIABLE NAME"
                              value={v.name}
                              onChange={(e) =>
                                updateVariable(idx, "name", e.target.value)
                              }
                            />
                          </div>
                          <div className="w-1/3">
                            <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                              Type
                            </label>
                            <select
                              className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black px-2 py-1 text-xs font-bold focus:outline-none"
                              value={v.type}
                              onChange={(e) =>
                                updateVariable(idx, "type", e.target.value)
                              }
                            >
                              <option value="Constant">Constant</option>
                              <option value="Data Layer Variable">
                                Data Layer
                              </option>
                              <option value="Custom JavaScript">
                                Custom JS
                              </option>
                              <option value="Lookup Table">Lookup Table</option>
                              <option value="Regex Table">Regex Table</option>
                            </select>
                          </div>
                          <div className="flex items-end">
                            <button
                              onClick={() => removeVariable(idx)}
                              className="bg-white border-2 border-bauhaus-black p-1.5 hover:bg-bauhaus-red hover:text-white transition-colors h-[30px]"
                              title="Remove Variable"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Bottom Row: Value or Editor */}
                        <div>
                          <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                            {isCustomJS ? "JavaScript Code" : "Value"}
                          </label>

                          {isCustomJS ? (
                            <button
                              onClick={() => setEditingVarIndex(idx)}
                              className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black px-3 py-2 text-xs font-mono flex items-center justify-between hover:bg-bauhaus-black hover:text-bauhaus-yellow transition-colors group"
                            >
                              <span className="flex items-center gap-2">
                                <Terminal className="w-4 h-4" />
                                <span className="opacity-50 group-hover:opacity-100">
                                  function() &#123; ... &#125;
                                </span>
                              </span>
                              <span className="text-[10px] font-bold uppercase bg-gray-100 text-bauhaus-black px-2 py-0.5 border border-gray-300 group-hover:bg-bauhaus-yellow group-hover:border-bauhaus-yellow">
                                Open Editor
                              </span>
                            </button>
                          ) : (
                            <input
                              className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black px-2 py-1 text-sm font-mono placeholder:text-gray-400 focus:outline-none focus:bg-blue-50"
                              placeholder={
                                v.type === "Data Layer Variable"
                                  ? "dataLayer.key"
                                  : "Value"
                              }
                              value={v.value}
                              onChange={(e) =>
                                updateVariable(idx, "value", e.target.value)
                              }
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {variables.length === 0 && (
                    <div className="text-center py-4 text-sm text-gray-500 font-bold uppercase opacity-50 border-2 border-dashed border-gray-300">
                      No variables yet
                    </div>
                  )}
                </div>
                <button
                  onClick={addVariable}
                  className="w-full border-2 border-dashed border-bauhaus-black py-3 mt-auto font-bold uppercase hover:bg-bauhaus-bg hover:border-solid transition-all flex items-center justify-center gap-2 text-bauhaus-black"
                >
                  <Plus className="w-5 h-5" /> Add Variable
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. TOOLBAR */}
        <div className="px-8 py-3 bg-gray-100 border-b-4 border-bauhaus-black flex items-center gap-4 sticky top-0 z-20">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-bauhaus-black" />
            <input
              type="text"
              placeholder="Search events, tags..."
              className="pl-9 pr-4 py-2 border-2 border-bauhaus-black bg-white outline-none w-64 text-sm font-bold placeholder:font-normal focus:shadow-hard-sm transition-shadow"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 px-2 border-l-2 border-gray-300">
            <Filter className="w-4 h-4 text-gray-400 mr-1" />
            {(["all", "valid", "error", "active", "inactive"] as const).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`
                        px-3 py-1 text-xs font-bold uppercase border-2 transition-all
                        ${
                          filterStatus === status
                            ? "bg-bauhaus-black text-white border-bauhaus-black"
                            : "bg-white text-gray-600 border-transparent hover:border-gray-300"
                        }
                     `}
                >
                  {status}
                </button>
              )
            )}
          </div>

          {/* UNDO / REDO CONTROLS */}
          <div className="flex items-center gap-1 border-l-2 border-gray-300 px-2">
              <button 
                  onClick={undo}
                  disabled={history.past.length === 0}
                  className="p-1.5 border-2 border-transparent hover:bg-white hover:border-bauhaus-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:border-transparent transition-all rounded"
                  title="Undo (Ctrl+Z)"
              >
                  <Undo className="w-4 h-4 text-bauhaus-black" />
              </button>
              <button 
                  onClick={redo}
                  disabled={history.future.length === 0}
                  className="p-1.5 border-2 border-transparent hover:bg-white hover:border-bauhaus-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:border-transparent transition-all rounded"
                  title="Redo (Ctrl+Y or Ctrl+Shift+Z)"
              >
                  <Redo className="w-4 h-4 text-bauhaus-black" />
              </button>
          </div>

          {selectedIds.size > 0 && (
            <div className="ml-auto flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
              <span className="text-xs font-bold uppercase bg-bauhaus-yellow px-2 py-1 border-2 border-bauhaus-black">
                {selectedIds.size} Selected
              </span>
              <button
                onClick={() => handleBulkAction("activate")}
                className="px-3 py-1 bg-white border-2 border-bauhaus-black text-xs font-bold uppercase hover:bg-green-100 transition-colors"
              >
                Activate
              </button>
              <button
                onClick={() => handleBulkAction("deactivate")}
                className="px-3 py-1 bg-white border-2 border-bauhaus-black text-xs font-bold uppercase hover:bg-gray-200 transition-colors"
              >
                Deactivate
              </button>
            </div>
          )}
        </div>

        {/* 4. MAIN TABLE */}
        <div className="flex-1 p-8 overflow-hidden flex flex-col min-h-0 relative z-10">
          <div className="bg-white border-4 border-bauhaus-black shadow-hard-lg flex-1 flex flex-col min-h-0 relative">
            {/* Scroll Container */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-separate border-spacing-0">
                <thead className="bg-bauhaus-black text-white uppercase text-sm font-bold tracking-wider sticky top-0 z-20">
                  <tr>
                    {/* Sticky First Column */}
                    <th className="px-4 py-4 w-12 border-b-4 border-white/20 text-center sticky left-0 z-30 bg-bauhaus-black">
                      <div
                        onClick={handleSelectAll}
                        className="cursor-pointer hover:text-bauhaus-yellow flex justify-center"
                        title="Select All Visible"
                      >
                        {selectedIds.size > 0 &&
                        selectedIds.size === processedRows.length ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </div>
                    </th>

                    <SortableHeader
                      label="GA4 Event Name"
                      sortKey="Event Name GA4"
                      currentSort={sortConfig}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="GTM Tag Name"
                      sortKey="Tag Name in Google Tag Manager"
                      currentSort={sortConfig}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="GTM Trigger"
                      sortKey="Trigger Name in Google Tag Manager"
                      currentSort={sortConfig}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="Custom Event"
                      sortKey="event"
                      currentSort={sortConfig}
                      onSort={handleSort}
                    />

                    <SortableHeader
                      label="Active"
                      sortKey="active"
                      currentSort={sortConfig}
                      onSort={handleSort}
                      center
                    />
                    <SortableHeader
                      label="Status"
                      sortKey="status"
                      currentSort={sortConfig}
                      onSort={handleSort}
                      center
                    />
                    <th className="px-4 py-4 border-b-4 border-white/20 text-center w-24">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm font-medium">
                  {processedRows.map((row) => {
                    const isSelected = selectedIds.has(row.id);
                    const rowOpacityClass = row.isActive
                      ? "opacity-100"
                      : "opacity-60 bg-gray-50";
                    const bgClass = isSelected ? "bg-blue-50" : "bg-white";

                    // MERGE Local + Global issues
                    const localIssues = rowIssuesMap.get(row.id) || [];
                    const globalIssues = duplicateIssuesMap[row.id] || [];
                    const allIssues = [...localIssues, ...globalIssues];
                    const hasError = allIssues.some(
                      (i) => i.severity === "error"
                    );
                    const hasWarning = allIssues.some(
                      (i) => i.severity === "warning"
                    );

                    return (
                      <tr
                        key={row.id}
                        className={`
                              transition-all
                              ${bgClass}
                              ${rowOpacityClass}
                              hover:bg-gray-50
                           `}
                      >
                        {/* Sticky First Column Checkbox */}
                        <td
                          className={`px-4 py-3 border-b-2 border-bauhaus-black border-r-2 text-center sticky left-0 z-10 ${
                            isSelected ? "bg-blue-50" : "bg-white"
                          }`}
                        >
                          <div
                            onClick={() => handleSelectRow(row.id)}
                            className="cursor-pointer flex justify-center text-bauhaus-black"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-5 h-5" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-2 border-b-2 border-bauhaus-black border-r-2">
                          <input
                            className="w-full bg-transparent outline-none font-bold text-bauhaus-black placeholder:font-normal placeholder:text-gray-400"
                            value={row["Event Name GA4"] || ""}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                "Event Name GA4",
                                e.target.value
                              )
                            }
                            placeholder="Required"
                          />
                        </td>

                        <td className="px-4 py-2 border-b-2 border-bauhaus-black border-r-2">
                          <input
                            className="w-full bg-transparent outline-none text-bauhaus-black"
                            value={row["Tag Name in Google Tag Manager"] || ""}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                "Tag Name in Google Tag Manager",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td className="px-4 py-2 border-b-2 border-bauhaus-black border-r-2">
                          <input
                            className="w-full bg-transparent outline-none text-bauhaus-black"
                            value={
                              row["Trigger Name in Google Tag Manager"] || ""
                            }
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                "Trigger Name in Google Tag Manager",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td className="px-4 py-2 border-b-2 border-bauhaus-black border-r-2">
                          <div className="bg-bauhaus-bg border border-bauhaus-black px-2 py-1 inline-block w-full">
                            <input
                              className="w-full bg-transparent outline-none text-center font-mono text-xs text-bauhaus-black"
                              value={row["event"] || ""}
                              onChange={(e) =>
                                updateRow(row.id, "event", e.target.value)
                              }
                              placeholder="custom_event"
                            />
                          </div>
                        </td>

                        <td className="px-4 py-2 border-b-2 border-bauhaus-black border-r-2 text-center">
                          <button
                            onClick={() => toggleRow(row.id)}
                            className={`
                                 mx-auto w-10 h-5 rounded-full border-2 border-bauhaus-black flex items-center transition-all shadow-sm
                                 ${
                                   row.isActive
                                     ? "bg-green-400 justify-end"
                                     : "bg-gray-300 justify-start"
                                 }
                               `}
                          >
                            <div className="w-3 h-3 bg-white border border-bauhaus-black rounded-full mx-0.5"></div>
                          </button>
                        </td>

                        <td className="px-4 py-3 border-b-2 border-bauhaus-black text-center">
                          <div className="flex justify-center">
                            {!row.isActive ? (
                              <Badge variant="neutral">Skip</Badge>
                            ) : hasError ? (
                              <div className="group relative">
                                <Badge variant="error">
                                  <AlertOctagon className="w-3 h-3 mr-1" />{" "}
                                  Error
                                </Badge>
                                <div className="absolute right-0 top-full mt-2 w-64 bg-bauhaus-red text-white p-3 text-xs font-medium z-50 border-2 border-bauhaus-black shadow-hard opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity text-left">
                                  <ul className="list-disc pl-4 space-y-1">
                                    {allIssues
                                      .filter((i) => i.severity === "error")
                                      .map((issue, idx) => (
                                        <li key={idx}>{issue.message}</li>
                                      ))}
                                  </ul>
                                </div>
                              </div>
                            ) : hasWarning ? (
                              <div className="group relative">
                                <Badge variant="warning">
                                  <AlertTriangle className="w-3 h-3 mr-1" />{" "}
                                  Warn
                                </Badge>
                                <div className="absolute right-0 top-full mt-2 w-64 bg-bauhaus-yellow text-bauhaus-black p-3 text-xs font-medium z-50 border-2 border-bauhaus-black shadow-hard opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity text-left">
                                  <ul className="list-disc pl-4 space-y-1">
                                    {allIssues
                                      .filter((i) => i.severity === "warning")
                                      .map((issue, idx) => (
                                        <li key={idx}>{issue.message}</li>
                                      ))}
                                  </ul>
                                </div>
                              </div>
                            ) : (
                              <Badge variant="success">
                                <Check className="w-3 h-3 mr-1" /> Valid
                              </Badge>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3 border-b-2 border-bauhaus-black text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleViewLogic(row)}
                              className="p-1.5 hover:bg-bauhaus-black hover:text-bauhaus-yellow border-2 border-transparent hover:border-bauhaus-black transition-all rounded"
                              title="View Logic Flow"
                            >
                              <Network className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleViewSnippet(row)}
                              className="p-1.5 hover:bg-bauhaus-yellow border-2 border-transparent hover:border-bauhaus-black transition-all rounded"
                              title="View Code Snippet"
                            >
                              <Code className="w-4 h-4 text-bauhaus-black" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {processedRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-12 text-gray-500 font-bold uppercase tracking-widest border-b-2 border-bauhaus-black"
                      >
                        No rows match your filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SortableHeader = ({
  label,
  sortKey,
  currentSort,
  onSort,
  center = false,
}: {
  label: string;
  sortKey: string;
  currentSort: { key: string; direction: "asc" | "desc" };
  onSort: (key: string) => void;
  center?: boolean;
}) => (
  <th
    className={`px-4 py-4 border-b-4 border-white/20 cursor-pointer hover:bg-white/10 transition-colors ${
      center ? "text-center" : "text-left"
    }`}
    onClick={() => onSort(sortKey)}
  >
    <div className={`flex items-center gap-2 ${center ? "justify-center" : ""}`}>
      {label}
      <div className="flex flex-col">
        <ArrowUp
          className={`w-2 h-2 ${
            currentSort.key === sortKey && currentSort.direction === "asc"
              ? "text-bauhaus-yellow"
              : "text-gray-500"
          }`}
        />
        <ArrowDown
          className={`w-2 h-2 ${
            currentSort.key === sortKey && currentSort.direction === "desc"
              ? "text-bauhaus-yellow"
              : "text-gray-500"
          }`}
        />
      </div>
    </div>
  </th>
);
