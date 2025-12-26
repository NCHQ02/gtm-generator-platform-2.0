
import React, { useMemo, useState } from "react";
import { Download, ArrowLeft, FileJson, Check, Terminal, Code, Copy, Book, Layers, FileText, X } from "lucide-react";
import { generateGtmJson } from "../../lib/processor";
import { generateDataLayerSnippet } from "../../lib/generators";
import { ProcessorResult } from "../../lib/types";
import { Badge } from "../ui/Badge";
import { useAppStore } from "../../lib/store";
import { useToast } from "../../lib/toast";
import { ContainerTree } from "../visualizer/ContainerTree";
import { generateTechnicalSpec } from "../../services/ai";
import { motion, AnimatePresence } from "framer-motion";

// Fix framer-motion TS issue
const MotionDiv = motion.div as any;

export const PreviewStep: React.FC = () => {
  const { project, setView } = useAppStore();
  const { addToast } = useToast();
  const data = project.currentData;
  const [viewMode, setViewMode] = useState<"json" | "guide" | "tree">("tree"); // Default to tree for better UX
  
  // Spec Gen State
  const [isGeneratingSpec, setIsGeneratingSpec] = useState(false);
  const [specContent, setSpecContent] = useState("");

  const isAiReady = !!project.apiKey;

  const result: ProcessorResult | null = useMemo(() => {
    if (!data) return null;
    return generateGtmJson(data, "Preview Build");
  }, [data]);

  const downloadJson = () => {
    if (!result?.json || !result?.fileName) return;
    const blob = new Blob([JSON.stringify(result.json, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    addToast({
      type: 'success',
      title: 'Download Started',
      message: `Saved as ${result.fileName}`
    });
  };

  const copySnippet = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    addToast({
      type: 'info',
      title: 'Copied Snippet',
      message: 'Code ready to paste.',
      duration: 1500
    });
  };

  const handleGenerateSpec = async () => {
    if(!isAiReady || !data) {
        addToast({ type: 'warning', title: 'AI Offline', message: 'Configure API Key in AI Central first.'});
        return;
    }

    setIsGeneratingSpec(true);
    try {
        const spec = await generateTechnicalSpec(data.trackingPlan);
        setSpecContent(spec);
    } catch (e) {
        addToast({ type: 'error', title: 'Generation Failed', message: 'Could not generate doc.'});
    } finally {
        setIsGeneratingSpec(false);
    }
  }

  if (!data || !result || !result.json) return <div className="p-12 font-bold text-bauhaus-red">Error generating preview</div>;
  const container = result.json.containerVersion;
  const activeRows = data.trackingPlan.filter(r => r.isActive && r.isValid);

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-bauhaus-bg overflow-hidden relative">
      
      {/* Spec Modal */}
      <AnimatePresence>
        {specContent && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/80 backdrop-blur-sm">
                <MotionDiv 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white w-full max-w-4xl h-full border-4 border-bauhaus-black shadow-hard-lg flex flex-col"
                >
                    <div className="bg-bauhaus-black text-white px-6 py-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <FileText className="w-6 h-6 text-bauhaus-yellow" />
                            <h3 className="text-xl font-black uppercase">Technical Documentation</h3>
                        </div>
                        <button onClick={() => setSpecContent("")}><X className="w-6 h-6" /></button>
                    </div>
                    <div className="flex-1 overflow-auto p-8 bg-gray-50">
                        <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{specContent}</pre>
                    </div>
                    <div className="p-4 border-t-4 border-bauhaus-black bg-white flex justify-end gap-4">
                        <button 
                            onClick={() => {
                                navigator.clipboard.writeText(specContent);
                                addToast({ type: 'success', title: 'Copied', message: 'Markdown copied to clipboard.'});
                            }}
                            className="bg-bauhaus-black text-white px-6 py-3 font-bold uppercase"
                        >
                            Copy Markdown
                        </button>
                    </div>
                </MotionDiv>
             </div>
        )}
      </AnimatePresence>

      {/* --- CONTENT --- */}
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-8 py-6 border-b-4 border-bauhaus-black bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView('workspace')}
              className="p-2 border-2 border-bauhaus-black hover:bg-bauhaus-black hover:text-white transition-all shadow-hard-sm"
              title="Back to Workspace"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
               <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black uppercase tracking-tighter text-bauhaus-black">
                      Generation Successful
                  </h2>
                  <Badge variant="success">Ready</Badge>
               </div>
               <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">
                  Version Control Check
               </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right hidden md:block">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">
                Filename Output
              </span>
              <span className="font-mono text-sm font-bold bg-yellow-50 px-2 py-1 border border-bauhaus-black">
                {result.fileName}
              </span>
            </div>
            
            {/* DOC GEN BUTTON */}
            {isAiReady && (
                <button
                    onClick={handleGenerateSpec}
                    disabled={isGeneratingSpec}
                    className="bg-white text-bauhaus-black px-4 py-3 font-bold uppercase border-2 border-bauhaus-black shadow-hard-sm hover:shadow-hard transition-all flex items-center gap-2"
                >
                    {isGeneratingSpec ? <div className="w-4 h-4 border-2 border-bauhaus-black border-t-transparent animate-spin rounded-full"></div> : <FileText className="w-4 h-4" />}
                    Gen Spec (AI)
                </button>
            )}

            <button
              onClick={downloadJson}
              className="bg-bauhaus-blue text-white px-6 py-3 font-black uppercase tracking-wider border-2 border-bauhaus-black shadow-hard hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-none transition-all flex items-center gap-3"
            >
              <Download className="w-5 h-5" />
              Download JSON
            </button>
          </div>
        </div>
  
        <div className="flex-1 overflow-hidden flex p-8 gap-8">
          {/* Left Column: Properties / Outline */}
          <div className="w-72 shrink-0 flex flex-col gap-6">
             {/* Stats Panel */}
             <div className="bg-white border-4 border-bauhaus-black shadow-hard p-0">
                <div className="bg-bauhaus-black text-white px-4 py-3 font-bold uppercase tracking-wider text-sm border-b-4 border-bauhaus-black">
                   Structure
                </div>
                <div className="p-4 space-y-2">
                   <StatRow label="Tags" count={container.tag.length} />
                   <StatRow label="Triggers" count={container.trigger.length} />
                   <StatRow label="Variables" count={container.variable.length} />
                </div>
             </div>
  
             {/* Metadata Panel */}
             <div className="bg-white border-4 border-bauhaus-black shadow-hard p-0 flex-1 flex flex-col">
                <div className="bg-bauhaus-yellow text-bauhaus-black px-4 py-3 font-bold uppercase tracking-wider text-sm border-b-4 border-bauhaus-black">
                   Metadata
                </div>
                <div className="p-4 space-y-4">
                   <div>
                      <div className="text-[10px] font-bold uppercase text-gray-500 mb-1">Fingerprint</div>
                      <div className="font-mono text-xs bg-gray-100 p-2 border border-gray-300 break-all">
                         {container.fingerprint}
                      </div>
                   </div>
                   
                   <div className="bg-green-50 border-2 border-green-800 p-3 flex gap-3 items-start">
                      <div className="bg-green-800 text-white rounded-full p-0.5 mt-0.5">
                         <Check className="w-3 h-3" strokeWidth={4} />
                      </div>
                      <span className="text-xs font-bold text-green-900 leading-tight uppercase">
                         JSON Validated<br/>Ready for Import
                      </span>
                   </div>
                </div>
             </div>
          </div>
  
          {/* Right Column: Code Viewer */}
          <div className="flex-1 bg-white border-4 border-bauhaus-black shadow-hard-lg flex flex-col overflow-hidden relative">
             <div className="bg-[#1e1e1e] text-white px-4 py-0 flex items-center justify-between shrink-0 border-b-4 border-bauhaus-black min-h-[50px]">
                <div className="flex items-center h-full">
                    <button 
                        onClick={() => setViewMode("tree")}
                        className={`
                            h-[50px] px-6 flex items-center gap-2 font-bold uppercase text-xs tracking-wider border-r-2 border-white/20 transition-colors
                            ${viewMode === 'tree' ? 'bg-bauhaus-black text-bauhaus-yellow border-t-4 border-t-bauhaus-yellow' : 'bg-[#1e1e1e] text-gray-400 hover:text-white border-t-4 border-t-transparent'}
                        `}
                    >
                        <Layers className="w-4 h-4" />
                        Visualizer
                    </button>
                    <button 
                        onClick={() => setViewMode("json")}
                        className={`
                            h-[50px] px-6 flex items-center gap-2 font-bold uppercase text-xs tracking-wider border-r-2 border-white/20 transition-colors
                            ${viewMode === 'json' ? 'bg-bauhaus-black text-bauhaus-yellow border-t-4 border-t-bauhaus-yellow' : 'bg-[#1e1e1e] text-gray-400 hover:text-white border-t-4 border-t-transparent'}
                        `}
                    >
                        <Terminal className="w-4 h-4" />
                        Source JSON
                    </button>
                    <button 
                        onClick={() => setViewMode("guide")}
                        className={`
                            h-[50px] px-6 flex items-center gap-2 font-bold uppercase text-xs tracking-wider border-r-2 border-white/20 transition-colors
                            ${viewMode === 'guide' ? 'bg-bauhaus-black text-bauhaus-yellow border-t-4 border-t-bauhaus-yellow' : 'bg-[#1e1e1e] text-gray-400 hover:text-white border-t-4 border-t-transparent'}
                        `}
                    >
                        <Code className="w-4 h-4" />
                        Developer Guide
                    </button>
                </div>
                <span className="text-xs font-mono opacity-50 px-4">{activeRows.length} events</span>
             </div>
             
             <div className="flex-1 overflow-auto bg-[#f4f4f4] relative h-full">
               {viewMode === "tree" && (
                   <div className="bg-bauhaus-bg min-h-full">
                       <ContainerTree container={result.json!} />
                   </div>
               )}

               {viewMode === "json" && (
                    <div className="p-6">
                        <pre className="text-xs font-mono leading-relaxed text-[#121212]">
                            <code>{JSON.stringify(result.json, null, 2)}</code>
                        </pre>
                    </div>
               )}
               
               {viewMode === "guide" && (
                    <div className="p-6 space-y-8 max-w-4xl mx-auto">
                        <div className="bg-blue-50 border-2 border-bauhaus-blue p-6 flex gap-4">
                            <Book className="w-8 h-8 text-bauhaus-blue shrink-0" />
                            <div>
                                <h3 className="font-black uppercase text-bauhaus-blue text-lg">Implementation Guide</h3>
                                <p className="text-sm text-gray-700 mt-2 font-medium">
                                    Share this guide with your developers. These code snippets must be triggered on the website to activate the tags in the generated GTM container.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {activeRows.map((row, idx) => {
                                const snippet = generateDataLayerSnippet(row);
                                return (
                                    <div key={idx} className="bg-white border-4 border-bauhaus-black shadow-hard">
                                        <div className="bg-gray-100 px-4 py-3 border-b-2 border-bauhaus-black flex justify-between items-center">
                                            <div>
                                                <span className="text-xs font-bold uppercase bg-bauhaus-black text-white px-2 py-1 mr-2">Event</span>
                                                <span className="font-bold text-bauhaus-black">{row["Event Name GA4"]}</span>
                                            </div>
                                            <div className="text-xs font-mono text-gray-500">
                                                {row["event"]}
                                            </div>
                                        </div>
                                        <div className="p-0 relative group">
                                            <pre className="p-4 bg-[#1e1e1e] text-green-400 text-sm font-mono overflow-x-auto">
                                                <code>{snippet}</code>
                                            </pre>
                                            <button 
                                                onClick={() => copySnippet(snippet, idx)}
                                                className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded hover:bg-white hover:text-bauhaus-black transition-all border border-white/20 hover:border-white"
                                            >
                                                <Copy className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
               )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatRow = ({ label, count }: { label: string; count: number }) => (
  <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-2 border-transparent hover:border-bauhaus-black transition-colors cursor-default">
    <span className="text-sm font-bold uppercase text-bauhaus-black">
      {label}
    </span>
    <span className="text-xs font-mono font-bold text-white bg-bauhaus-black px-2 py-0.5">
      {count}
    </span>
  </div>
);
