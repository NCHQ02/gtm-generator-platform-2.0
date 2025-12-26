import React, { useState, useEffect } from "react";
import {
  Bot,
  Key,
  Eye,
  EyeOff,
  Save,
  CheckCircle,
  XCircle,
  Zap,
  Code,
  Search,
  ShieldCheck,
  Activity,
  Cpu,
  Loader2,
  Settings2,
  Languages,
  ToggleLeft,
  ToggleRight,
  ShieldAlert,
} from "lucide-react";
import { useAppStore } from "../../lib/store";
import { useToast } from "../../lib/toast";
import { validateApiKey } from "../../services/ai";
import { AiConfig } from "../../lib/types";

export const AiHubView: React.FC = () => {
  const { project, setApiKey, setAiConfig } = useAppStore();
  const { addToast } = useToast();

  const [tempKey, setTempKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (project.apiKey) {
      setTempKey(project.apiKey);
    }
  }, [project.apiKey]);

  const handleSaveKey = async () => {
    if (!tempKey.trim()) {
      addToast({
        type: "error",
        title: "Error",
        message: "API Key cannot be empty.",
      });
      return;
    }

    setIsValidating(true);
    try {
      await validateApiKey(tempKey);

      setApiKey(tempKey);
      addToast({
        type: "success",
        title: "Connection Established",
        message: "API Key verified and saved successfully.",
      });
    } catch (error: any) {
      let msg = "Unknown error occurred.";
      if (
        error.message?.includes("400") ||
        error.message?.includes("INVALID_ARGUMENT")
      ) {
        msg = "Invalid API Key format.";
      } else if (
        error.message?.includes("403") ||
        error.message?.includes("PERMISSION_DENIED")
      ) {
        msg = "Permission denied. Check your API Key scopes/billing.";
      } else {
        msg = error.message || "Failed to verify key.";
      }

      addToast({
        type: "error",
        title: "Validation Failed",
        message: msg,
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleConfigChange = (field: keyof AiConfig, value: any) => {
    setAiConfig({
      ...project.aiConfig,
      [field]: value,
    });
  };

  const toggleCapability = (key: keyof AiConfig["capabilities"]) => {
    const currentCaps = project.aiConfig.capabilities;
    setAiConfig({
      ...project.aiConfig,
      capabilities: {
        ...currentCaps,
        [key]: !currentCaps[key],
      },
    });
  };

  const isActive = !!project.apiKey;
  const stats = project.aiStats;
  const config = project.aiConfig;
  const caps = config.capabilities;

  return (
    <div className="h-full overflow-y-auto bg-bauhaus-bg p-8 md:p-12 relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 p-0 pointer-events-none opacity-5">
        <Bot size={500} strokeWidth={0.5} />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* HEADER */}
        <div className="mb-12 border-b-4 border-bauhaus-black pb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="bg-bauhaus-black text-white p-3 shadow-hard-sm">
              <Bot className="w-8 h-8" />
            </div>
            <h1 className="text-6xl font-black uppercase tracking-tighter text-bauhaus-black leading-none">
              AI Central
            </h1>
          </div>
          <p className="text-xl font-medium text-gray-600 max-w-2xl">
            Central command for Gemini AI integration. Manage your keys, monitor
            usage, and configure model intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* LEFT COLUMN: STATUS & KEY CONFIG */}
          <div className="lg:col-span-1 space-y-8">
            {/* Status Card */}
            <div
              className={`
                    border-4 border-bauhaus-black p-6 shadow-hard transition-colors
                    ${isActive ? "bg-green-100" : "bg-white"}
                `}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-black uppercase text-sm tracking-widest">
                  System Status
                </span>
                {isActive ? (
                  <div className="flex items-center gap-2 text-green-700 bg-white px-2 py-1 border border-green-700 font-bold text-xs uppercase">
                    <Activity className="w-3 h-3 animate-pulse" /> Online
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-700 bg-white px-2 py-1 border border-red-700 font-bold text-xs uppercase">
                    <XCircle className="w-3 h-3" /> Offline
                  </div>
                )}
              </div>

              <div className="text-center py-6">
                <div
                  className={`
                            w-24 h-24 rounded-full border-4 border-bauhaus-black mx-auto flex items-center justify-center mb-4
                            ${isActive ? "bg-green-500" : "bg-gray-200"}
                        `}
                >
                  <Cpu
                    className={`w-12 h-12 ${
                      isActive ? "text-white" : "text-gray-400"
                    }`}
                  />
                </div>
                <h3 className="font-black uppercase text-xl">
                  {isActive ? "Gemini Active" : "Gemini Disconnected"}
                </h3>
              </div>
            </div>

            {/* API Key Card */}
            <div className="bg-white border-4 border-bauhaus-black shadow-hard p-6">
              <h3 className="text-lg font-black uppercase mb-4 flex items-center gap-2">
                <Key className="w-5 h-5 text-bauhaus-blue" />
                Access Key
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-gray-500">
                    Gemini API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={tempKey}
                      onChange={(e) => setTempKey(e.target.value)}
                      placeholder="Paste your key here..."
                      className="w-full border-2 border-bauhaus-black p-3 pr-12 font-mono text-sm focus:bg-blue-50 focus:outline-none placeholder:text-gray-300"
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-bauhaus-black"
                    >
                      {showKey ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSaveKey}
                  disabled={isValidating}
                  className={`
                                w-full py-3 font-bold uppercase tracking-wider border-2 border-bauhaus-black shadow-hard-sm transition-all flex items-center justify-center gap-2
                                ${
                                  isValidating
                                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                    : "bg-bauhaus-black text-bauhaus-yellow hover:translate-y-[2px] hover:shadow-none"
                                }
                            `}
                >
                  {isValidating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {isActive ? "Update Key" : "Activate AI"}
                    </>
                  )}
                </button>

                <div className="flex items-start gap-2 text-[10px] text-gray-500 bg-gray-50 p-2 border border-gray-200">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-bauhaus-blue" />
                  <p>
                    Key is stored securely in your browser's local storage. We
                    do not transmit it to any 3rd party servers besides Google.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: PREFERENCES & STATS */}
          <div className="lg:col-span-2 space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                label="Total Requests"
                value={stats.totalRequests}
                color="bg-bauhaus-yellow"
                icon={Activity}
              />
              <StatCard
                label="Mappings Auto-fixed"
                value={stats.mappingsGenerated}
                color="bg-bauhaus-blue"
                icon={Search}
                textColor="text-white"
              />
              <StatCard
                label="Code Snippets"
                value={stats.codeSnippetsGenerated}
                color="bg-bauhaus-red"
                icon={Code}
                textColor="text-white"
              />
            </div>

            {/* Model & Preferences Card */}
            <div className="bg-white border-4 border-bauhaus-black shadow-hard p-8">
              <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                <Settings2 className="w-6 h-6 text-bauhaus-yellow fill-bauhaus-black" />
                AI Preferences
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs font-bold uppercase mb-3 flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    Model Selection
                  </label>
                  <div className="flex flex-col gap-3">
                    <label
                      className={`
                                    flex items-center gap-3 p-3 border-2 cursor-pointer transition-all
                                    ${
                                      config.model === "gemini-2.5-flash"
                                        ? "border-bauhaus-black bg-blue-50"
                                        : "border-gray-200 hover:border-bauhaus-black"
                                    }
                                `}
                    >
                      <input
                        type="radio"
                        name="model"
                        className="w-4 h-4 accent-bauhaus-black"
                        checked={config.model === "gemini-2.5-flash"}
                        onChange={() =>
                          handleConfigChange("model", "gemini-2.5-flash")
                        }
                      />
                      <div>
                        <span className="font-bold uppercase text-sm block">
                          Gemini 2.5 Flash
                        </span>
                        <span className="text-xs text-gray-500">
                          Fast, Cost-effective, High Speed
                        </span>
                      </div>
                    </label>

                    <label
                      className={`
                                    flex items-center gap-3 p-3 border-2 cursor-pointer transition-all
                                    ${
                                      config.model === "gemini-3-pro-preview"
                                        ? "border-bauhaus-black bg-yellow-50"
                                        : "border-gray-200 hover:border-bauhaus-black"
                                    }
                                `}
                    >
                      <input
                        type="radio"
                        name="model"
                        className="w-4 h-4 accent-bauhaus-black"
                        checked={config.model === "gemini-3-pro-preview"}
                        onChange={() =>
                          handleConfigChange("model", "gemini-3-pro-preview")
                        }
                      />
                      <div>
                        <span className="font-bold uppercase text-sm block">
                          Gemini 3 Pro Preview
                        </span>
                        <span className="text-xs text-gray-500">
                          Intelligent, Better Reasoning
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-3 flex items-center gap-2">
                    <Languages className="w-4 h-4" />
                    Response Language
                  </label>
                  <div className="space-y-3">
                    <select
                      value={config.language}
                      onChange={(e) =>
                        handleConfigChange("language", e.target.value)
                      }
                      className="w-full border-2 border-bauhaus-black p-3 font-bold text-sm focus:outline-none"
                    >
                      <option value="en">English (Default)</option>
                      <option value="vi">Tiếng Việt (Vietnamese)</option>
                    </select>
                    <p className="text-xs text-gray-500 bg-gray-50 p-2 border border-gray-200">
                      Determines the language used for Audit results and
                      explanations. Code generation remains in English/JS.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Capabilities Toggle Section (NEW) */}
            <div className="bg-white border-4 border-bauhaus-black shadow-hard p-8">
              <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                <Zap className="w-6 h-6 text-bauhaus-yellow fill-bauhaus-black" />
                Enabled Capabilities
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Toggle specific features to control AI usage and costs. Disabled
                features will be hidden or locked in the workspace.
              </p>

              <div className="space-y-4">
                <CapabilityToggle
                  title="Intelligent Mapping"
                  desc="Analyzes Excel headers during import to auto-map columns."
                  enabled={caps.mapping}
                  onToggle={() => toggleCapability("mapping")}
                  icon={Search}
                />
                <CapabilityToggle
                  title="Smart Audit"
                  desc="Scans tracking plan for naming conventions and logic errors."
                  enabled={caps.audit}
                  onToggle={() => toggleCapability("audit")}
                  icon={ShieldAlert}
                />
                <CapabilityToggle
                  title="JS Code Generator"
                  desc="Writes custom JavaScript variables from natural language prompts."
                  enabled={caps.code}
                  onToggle={() => toggleCapability("code")}
                  icon={Code}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({
  label,
  value,
  color,
  icon: Icon,
  textColor = "text-bauhaus-black",
}: any) => (
  <div
    className={`${color} ${textColor} border-4 border-bauhaus-black p-4 shadow-hard hover:-translate-y-1 transition-transform`}
  >
    <div className="flex justify-between items-start mb-2">
      <Icon className="w-5 h-5 opacity-80" />
      <span className="text-xs font-bold uppercase tracking-widest opacity-80">
        Local Usage
      </span>
    </div>
    <div className="text-4xl font-black">{value}</div>
    <div className="text-sm font-bold uppercase mt-1 opacity-90">{label}</div>
  </div>
);

const CapabilityToggle = ({
  title,
  desc,
  enabled,
  onToggle,
  icon: Icon,
}: any) => (
  <div
    className={`
        flex items-center justify-between p-4 border-2 transition-all cursor-pointer
        ${
          enabled
            ? "border-bauhaus-black bg-white"
            : "border-gray-200 bg-gray-50 opacity-80 hover:opacity-100"
        }
    `}
    onClick={onToggle}
  >
    <div className="flex items-start gap-4">
      <div
        className={`
                w-10 h-10 border-2 border-bauhaus-black flex items-center justify-center shrink-0
                ${
                  enabled
                    ? "bg-bauhaus-black text-bauhaus-yellow"
                    : "bg-gray-200 text-gray-400"
                }
            `}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h4
          className={`font-bold uppercase text-sm ${
            enabled ? "text-bauhaus-black" : "text-gray-500"
          }`}
        >
          {title}
        </h4>
        <p className="text-xs text-gray-500 mt-1 max-w-sm">{desc}</p>
      </div>
    </div>
    <div className="text-bauhaus-black">
      {enabled ? (
        <ToggleRight className="w-8 h-8 fill-green-400" />
      ) : (
        <ToggleLeft className="w-8 h-8 text-gray-400" />
      )}
    </div>
  </div>
);
