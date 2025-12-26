
import React, { useState, useMemo } from "react";
import { BuildLog } from "../../lib/types";
import {
  Download,
  Eye,
  X,
  History,
  FileJson,
  Clock,
  Archive,
  Database,
  Square,
  CheckSquare,
  ArrowRightLeft,
  Plus,
  Minus,
  AlertCircle,
  Share2,
  Loader2,
  Check
} from "lucide-react";
import { Badge } from "../ui/Badge";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../../lib/store";
import { storageService } from "../../services/storage";
import { useToast } from "../../lib/toast";

// Fix for TS error regarding className on motion components
const MotionDiv = motion.div as any;

export const HistoryView: React.FC = () => {
  const { project, setProjectData } = useAppStore();
  const { addToast } = useToast();
  const logs = project.buildHistory || [];
  
  const [selectedLog, setSelectedLog] = useState<BuildLog | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [isSharingId, setIsSharingId] = useState<string | null>(null);

  // --- ACTIONS ---

  const handleDownload = (log: BuildLog) => {
    if (log.jsonSnapshot) {
        const blob = new Blob([log.jsonSnapshot], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = log.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } else {
        alert("This log has no saved data.");
    }
  };

  const handleShare = async (log: BuildLog) => {
      if (!log.jsonSnapshot) {
          addToast({ type: 'error', title: 'Share Failed', message: 'No data found in this log.' });
          return;
      }

      // 1. Check if already shared (Optimization)
      if (log.shareId) {
          const shareUrl = `${window.location.origin}/?share_id=${log.shareId}`;
          await navigator.clipboard.writeText(shareUrl);
          addToast({ 
              type: 'success', 
              title: 'Existing Link Copied', 
              message: 'This file is already shared. Link copied!',
              duration: 4000
          });
          return;
      }

      // 2. Create new share
      setIsSharingId(log.id);
      try {
          const shareId = await storageService.createPublicShare(
              log.jsonSnapshot, 
              log.fileName,
              { 
                  sourceType: log.sourceType, 
                  sourceUrl: log.sourceUrl, 
                  sourceName: log.sourceName 
              }
          );
          
          // 3. Save shareId back to the log so we don't upload again
          const newState = await storageService.updateBuildLog(log.id, { shareId });
          // Force update local store to reflect the new shareId immediately in UI
          useAppStore.setState({ project: newState });

          const shareUrl = `${window.location.origin}/?share_id=${shareId}`;
          await navigator.clipboard.writeText(shareUrl);
          addToast({ 
              type: 'success', 
              title: 'Link Created & Copied', 
              message: 'File uploaded securely to public share.',
              duration: 5000
          });
      } catch (e: any) {
          console.error("Share Failed:", e);
          
          // INTELLIGENT FALLBACK
          // If Firestore denies permission, we auto-download the file instead
          if (e.message === 'PERMISSION_DENIED' || e.code === 'permission-denied') {
              addToast({ 
                  type: 'warning', 
                  title: 'Cloud Sharing Unavailable', 
                  message: 'Server permissions denied. Downloading file locally instead.',
                  duration: 4000
              });
              handleDownload(log); // Fallback to local download
          } else {
              addToast({ 
                  type: 'error', 
                  title: 'Share Error', 
                  message: e.message || 'Could not create public link.' 
              });
          }
      } finally {
          setIsSharingId(null);
      }
  };

  const handleViewDetail = (log: BuildLog) => {
    setSelectedLog(log);
  };

  const handleCloseDetail = () => {
    setSelectedLog(null);
  };

  const toggleCompareSelect = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      if (prev.length >= 2) {
        // FIFO: Remove first selected, add new one
        return [prev[1], id];
      }
      return [...prev, id];
    });
  };

  // --- DIFF LOGIC ---
  const diffData = useMemo(() => {
    if (compareIds.length !== 2) return null;
    
    // Find logs and sort by timestamp to ensure we compare Old -> New
    const selectedLogs = logs.filter(l => compareIds.includes(l.id));
    selectedLogs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    if (selectedLogs.length < 2) return null;

    const [oldVer, newVer] = selectedLogs;
    
    try {
      if (!oldVer.jsonSnapshot || !newVer.jsonSnapshot) return null;

      const oldJson = JSON.parse(oldVer.jsonSnapshot);
      const newJson = JSON.parse(newVer.jsonSnapshot);

      const compareEntities = (arr1: any[] = [], arr2: any[] = []) => {
        const map1 = new Map(arr1.map((i: any) => [i.name, i]));
        const map2 = new Map(arr2.map((i: any) => [i.name, i]));
        
        const added = arr2.filter((i: any) => !map1.has(i.name)).map((i: any) => i.name);
        const removed = arr1.filter((i: any) => !map2.has(i.name)).map((i: any) => i.name);
        
        return { added, removed };
      };

      const tags = compareEntities(oldJson.containerVersion.tag, newJson.containerVersion.tag);
      const triggers = compareEntities(oldJson.containerVersion.trigger, newJson.containerVersion.trigger);
      const variables = compareEntities(oldJson.containerVersion.variable, newJson.containerVersion.variable);

      return {
        oldVer,
        newVer,
        diffs: { tags, triggers, variables }
      };
    } catch (e) {
      console.error("Failed to parse JSON for diff", e);
      return null;
    }
  }, [compareIds, logs, showDiffModal]);

  return (
    <div className="relative h-full overflow-y-auto bg-bauhaus-bg overflow-x-hidden">
      {/* ... (Keep background decor) ... */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none z-0"
        style={{
          backgroundImage: "radial-gradient(#121212 1.5px, transparent 1.5px)",
          backgroundSize: "24px 24px",
        }}
      ></div>

      <div className="absolute top-10 right-[-50px] pointer-events-none z-0 opacity-5 select-none">
        <h1 className="text-[12rem] font-black uppercase text-bauhaus-black leading-none transform rotate-90">
          Archive
        </h1>
      </div>

      <MotionDiv
        className="absolute top-[-50px] left-[-50px] pointer-events-none z-0 opacity-10 text-bauhaus-blue"
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
      >
        <History size={400} strokeWidth={0.5} />
      </MotionDiv>

      {/* --- MAIN CONTENT --- */}
      <div className="relative z-10 p-12 max-w-6xl mx-auto pb-32">
        <div className="mb-8 flex items-end gap-4 border-b-4 border-bauhaus-black pb-6 bg-white/80 backdrop-blur-sm p-6 shadow-hard-sm">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-bauhaus-black text-white p-1.5">
                <Archive className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-bauhaus-red">
                System Logs
              </span>
            </div>
            <h2 className="text-5xl font-black uppercase tracking-tighter text-bauhaus-black">
              Build History
            </h2>
            <p className="text-bauhaus-black font-medium mt-2 max-w-2xl">
              Archive of all generated GTM container versions.
            </p>
          </div>
          <div className="ml-auto">
            <div className="bg-bauhaus-yellow border-2 border-bauhaus-black px-3 py-1 font-bold uppercase text-sm shadow-hard-sm flex items-center gap-2">
              <Database className="w-4 h-4" />
              <span>Total Builds: {logs.length}</span>
            </div>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-20 border-4 border-dashed border-bauhaus-black bg-white shadow-hard relative overflow-hidden group">
            <MotionDiv className="absolute inset-0 bg-gray-50 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></MotionDiv>
            <div className="relative z-10">
              <History className="w-16 h-16 text-bauhaus-black mx-auto mb-6 opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
              <p className="text-xl font-bold uppercase text-bauhaus-black opacity-50 group-hover:opacity-100 transition-opacity">
                No builds generated yet
              </p>
              <p className="text-sm font-medium text-gray-400 mt-2">
                Start a new project to see logs here.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-0 border-4 border-bauhaus-black bg-white shadow-hard-lg">
            {/* Header Row */}
            <div className="grid grid-cols-12 bg-bauhaus-black text-white font-bold uppercase text-sm tracking-wider py-4 px-6 border-b-4 border-bauhaus-black">
              <div className="col-span-1 text-center">Compare</div>
              <div className="col-span-2">Version</div>
              <div className="col-span-3">Date</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Stats</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {/* Rows */}
            {logs.map((log, index) => {
              const isSelected = compareIds.includes(log.id);
              const isSharingThis = isSharingId === log.id;
              // Check if previously shared
              const isShared = !!log.shareId;

              return (
                <div
                  key={log.id}
                  className={`
                    grid grid-cols-12 items-center px-6 py-4 border-b-2 border-bauhaus-black last:border-b-0 hover:bg-blue-50 transition-colors group
                    ${isSelected ? "bg-yellow-50" : (index % 2 === 0 ? "bg-white" : "bg-gray-50")}
                  `}
                >
                  <div className="col-span-1 flex justify-center">
                    <button 
                      onClick={() => toggleCompareSelect(log.id)}
                      disabled={!log.jsonSnapshot} 
                      className={`
                        p-1 hover:text-bauhaus-blue transition-colors
                        ${isSelected ? "text-bauhaus-blue" : "text-gray-300"}
                        ${!log.jsonSnapshot ? "opacity-20 cursor-not-allowed" : ""}
                      `}
                      title={!log.jsonSnapshot ? "Diff unavailable (No local data)" : "Select to Compare"}
                    >
                      {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                    </button>
                  </div>
                  <div className="col-span-2 font-mono font-bold text-sm">
                    <span className={`px-2 py-1 border border-bauhaus-black w-fit transition-colors ${isSelected ? 'bg-bauhaus-yellow text-bauhaus-black' : 'bg-bauhaus-bg'}`}>
                      {log.version}
                    </span>
                  </div>
                  <div className="col-span-3 font-medium text-sm flex items-center gap-2">
                    <Clock className="w-3 h-3 text-gray-400" />
                    {new Date(log.timestamp).toLocaleDateString()}{" "}
                    <span className="text-gray-400">|</span>{" "}
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="col-span-2">
                    {log.status === "success" ? (
                      <Badge variant="success">Success</Badge>
                    ) : (
                      <Badge variant="error">Failed</Badge>
                    )}
                  </div>
                  <div className="col-span-2 text-xs font-bold uppercase text-gray-500">
                    <span className="text-bauhaus-black">{log.stats.tags}</span>{" "}
                    Tags <span className="mx-1">/</span>{" "}
                    <span className="text-bauhaus-black">
                      {log.stats.triggers}
                    </span>{" "}
                    Triggers
                  </div>
                  <div className="col-span-2 text-right flex justify-end gap-2">
                    {/* Share Button (UPDATED) */}
                    <button
                        onClick={() => handleShare(log)}
                        disabled={!log.jsonSnapshot || isSharingThis}
                        className={`
                            p-2 border-2 border-transparent transition-all rounded-none
                            ${isShared 
                                ? 'text-green-600 bg-green-50 border-green-200 hover:border-green-600' 
                                : 'opacity-60 hover:opacity-100 hover:border-bauhaus-black hover:bg-white'}
                        `}
                        title={isShared ? "Already Shared (Click to Copy Link)" : "Create Public Share Link"}
                    >
                        {isSharingThis ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : isShared ? (
                            <Check className="w-5 h-5" strokeWidth={3} />
                        ) : (
                            <Share2 className="w-5 h-5 text-bauhaus-black" />
                        )}
                    </button>

                    <button
                      onClick={() => handleViewDetail(log)}
                      className="p-2 border-2 border-transparent hover:border-bauhaus-black hover:bg-white transition-all rounded-none opacity-60 hover:opacity-100"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5 text-bauhaus-black" />
                    </button>
                    <button
                      onClick={() => handleDownload(log)}
                      className="p-2 text-white border-2 border-bauhaus-black shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all bg-gray-700 hover:bg-bauhaus-black"
                      title="Download JSON"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ... Compare Action Bar (Keep same logic) ... */}
        <AnimatePresence>
          {compareIds.length === 2 && (
            <MotionDiv
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40"
            >
              <div className="bg-bauhaus-black text-white p-2 pl-6 pr-2 shadow-hard-lg flex items-center gap-6 border-4 border-white">
                <div className="flex flex-col">
                  <span className="text-xs font-bold uppercase text-gray-400 tracking-widest">Action</span>
                  <span className="font-bold text-lg uppercase leading-none">Compare Versions</span>
                </div>
                <div className="h-8 w-px bg-gray-600"></div>
                <button 
                  onClick={() => setShowDiffModal(true)}
                  className="bg-bauhaus-yellow text-bauhaus-black px-6 py-3 font-black uppercase hover:bg-white transition-colors flex items-center gap-2"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  Analyze Differences
                </button>
                <button 
                  onClick={() => setCompareIds([])}
                  className="p-2 hover:text-bauhaus-red"
                  title="Clear selection"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </MotionDiv>
          )}
        </AnimatePresence>

        {/* ... (Keep existing Modals) ... */}
        <AnimatePresence>
          {showDiffModal && diffData && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
               <MotionDiv 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 className="absolute inset-0 bg-bauhaus-black/90 backdrop-blur-sm"
                 onClick={() => setShowDiffModal(false)}
               />
               
               <MotionDiv
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 exit={{ scale: 0.9, opacity: 0 }}
                 className="bg-bauhaus-bg w-full max-w-5xl h-full max-h-[85vh] relative z-10 flex flex-col border-4 border-bauhaus-black shadow-hard-lg"
               >
                  <div className="bg-white border-b-4 border-bauhaus-black p-6 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                       <div className="bg-bauhaus-black text-white p-3 shadow-hard-sm">
                          <ArrowRightLeft className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className="text-3xl font-black uppercase tracking-tighter text-bauhaus-black">
                             Version Diff
                          </h3>
                          <div className="flex items-center gap-3 text-sm font-mono font-bold mt-1">
                             <span className="bg-gray-200 px-2 text-gray-600 line-through">{diffData.oldVer.version}</span>
                             <ArrowRightLeft className="w-3 h-3 text-gray-400" />
                             <span className="bg-bauhaus-yellow px-2 text-bauhaus-black border border-bauhaus-black shadow-sm">{diffData.newVer.version}</span>
                          </div>
                       </div>
                    </div>
                    <button 
                       onClick={() => setShowDiffModal(false)}
                       className="bg-bauhaus-red text-white p-2 border-2 border-bauhaus-black shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                    >
                       <X className="w-6 h-6" />
                    </button>
                 </div>

                 <div className="flex-1 overflow-y-auto p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                       <DiffSection title="Tags" diff={diffData.diffs.tags} color="bg-bauhaus-blue" />
                       <DiffSection title="Triggers" diff={diffData.diffs.triggers} color="bg-bauhaus-yellow" />
                       <DiffSection title="Variables" diff={diffData.diffs.variables} color="bg-bauhaus-red" />
                    </div>
                 </div>
               </MotionDiv>
             </div>
          )}
        </AnimatePresence>

        {/* ... (Detail Modal) ... */}
        {selectedLog && (
          <div
            className="fixed inset-0 z-50 bg-bauhaus-black/80 backdrop-blur-sm flex items-center justify-center p-8"
            onClick={handleCloseDetail}
          >
            <MotionDiv
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border-4 border-bauhaus-black shadow-hard-lg max-w-4xl w-full max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-8 py-5 border-b-4 border-bauhaus-black bg-bauhaus-yellow flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="bg-bauhaus-black p-2 text-white shadow-hard-sm">
                    <FileJson className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tight">
                      Build Details
                    </h3>
                    <p className="text-xs font-bold uppercase tracking-widest text-bauhaus-black opacity-60">
                      ID: {selectedLog.id}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseDetail}
                  className="bg-white border-2 border-bauhaus-black p-2 hover:bg-bauhaus-red hover:text-white transition-colors shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-auto p-8 bg-bauhaus-bg relative">
                {/* Internal Decor */}
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <FileJson className="w-32 h-32" />
                </div>

                <div className="grid grid-cols-2 gap-8 mb-8 relative z-10">
                  {/* Meta Card */}
                  <div className="bg-white border-4 border-bauhaus-black p-6 shadow-hard">
                    <h4 className="text-lg font-black uppercase mb-4 border-b-2 border-bauhaus-black pb-2 flex items-center gap-2">
                      <div className="w-3 h-3 bg-bauhaus-blue rounded-full"></div>
                      Meta Info
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                        <span className="font-bold text-gray-500 uppercase">
                          Version
                        </span>
                        <span className="font-mono bg-bauhaus-black text-bauhaus-yellow px-2 font-bold">
                          {selectedLog.version}
                        </span>
                      </div>
                      
                      {/* Shared Status Display */}
                      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                        <span className="font-bold text-gray-500 uppercase">
                          Sharing
                        </span>
                        {selectedLog.shareId ? (
                            <span className="font-bold text-green-600 flex items-center gap-1 cursor-pointer hover:underline" onClick={() => handleShare(selectedLog)}>
                                <Share2 className="w-3 h-3" /> Public Link
                            </span>
                        ) : (
                            <span className="font-bold text-gray-400 flex items-center gap-1">
                                <Share2 className="w-3 h-3" /> Not Shared
                            </span>
                        )}
                      </div>

                      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                        <span className="font-bold text-gray-500 uppercase">
                          Status
                        </span>
                        <span>
                          {selectedLog.status === "success" ? (
                            <Badge variant="success">Success</Badge>
                          ) : (
                            <Badge variant="error">Failed</Badge>
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                        <span className="font-bold text-gray-500 uppercase">
                          Date
                        </span>
                        <span className="font-medium font-mono">
                          {new Date(selectedLog.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-500 uppercase">
                          Filename
                        </span>
                        <span className="font-mono text-xs text-bauhaus-blue">
                          {selectedLog.fileName}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stats Card */}
                  <div className="bg-white border-4 border-bauhaus-black p-6 shadow-hard">
                    <h4 className="text-lg font-black uppercase mb-4 border-b-2 border-bauhaus-black pb-2 flex items-center gap-2">
                      <div className="w-3 h-3 bg-bauhaus-red transform rotate-45"></div>
                      Statistics
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      {/* ... Stats Grid items ... */}
                      <div className="text-center p-2 bg-blue-50 border-2 border-bauhaus-black hover:-translate-y-1 transition-transform">
                        <div className="text-2xl font-black text-bauhaus-blue">
                          {selectedLog.stats.tags}
                        </div>
                        <div className="text-[10px] uppercase font-bold text-gray-500">
                          Tags
                        </div>
                      </div>
                       <div className="text-center p-2 bg-yellow-50 border-2 border-bauhaus-black hover:-translate-y-1 transition-transform">
                        <div className="text-2xl font-black text-bauhaus-black">
                          {selectedLog.stats.triggers}
                        </div>
                        <div className="text-[10px] uppercase font-bold text-gray-500">
                          Triggers
                        </div>
                      </div>
                       <div className="text-center p-2 bg-gray-50 border-2 border-bauhaus-black hover:-translate-y-1 transition-transform">
                        <div className="text-2xl font-black text-gray-700">
                          {selectedLog.stats.variables}
                        </div>
                        <div className="text-[10px] uppercase font-bold text-gray-500">
                          Variables
                        </div>
                      </div>
                       <div className="text-center p-2 bg-red-50 border-2 border-bauhaus-black hover:-translate-y-1 transition-transform">
                        <div className="text-2xl font-black text-bauhaus-red">
                          {selectedLog.stats.skipped}
                        </div>
                        <div className="text-[10px] uppercase font-bold text-gray-500">
                          Skipped
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* JSON Preview */}
                <div className="bg-white border-4 border-bauhaus-black p-0 shadow-hard overflow-hidden relative z-10">
                  <div className="bg-bauhaus-black text-white px-4 py-2 font-bold uppercase text-xs tracking-wider flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span>JSON Snapshot</span>
                    </div>
                    <span className="font-mono opacity-60">read-only</span>
                  </div>
                  <div className="bg-[#1e1e1e] overflow-auto max-h-64 p-4">
                     {selectedLog.jsonSnapshot ? (
                         <pre className="text-xs font-mono text-green-400 whitespace-pre-wrap leading-relaxed">
                            <code>{selectedLog.jsonSnapshot.substring(0, 5000) + (selectedLog.jsonSnapshot.length > 5000 ? '...' : '')}</code>
                         </pre>
                     ) : (
                         <div className="text-gray-500 text-xs italic p-4 text-center">
                            Snapshot not stored locally.
                         </div>
                     )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-8 py-5 border-t-4 border-bauhaus-black bg-white flex justify-end gap-4 shrink-0">
                <button
                  onClick={handleCloseDetail}
                  className="px-6 py-3 text-sm font-bold uppercase tracking-wider border-2 border-bauhaus-black hover:bg-gray-100 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownload(selectedLog)}
                  className="px-6 py-3 text-sm font-bold uppercase tracking-wider text-white border-2 border-bauhaus-black shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all flex items-center gap-2 bg-bauhaus-blue"
                >
                  <Download className="w-4 h-4" />
                  Download JSON
                </button>
              </div>
            </MotionDiv>
          </div>
        )}
      </div>
    </div>
  );
};

// ... (DiffSection helper remains unchanged)
const DiffSection = ({ title, diff, color }: { title: string, diff: { added: string[], removed: string[] }, color: string }) => {
  const hasChanges = diff.added.length > 0 || diff.removed.length > 0;
  
  return (
    <div className="bg-white border-4 border-bauhaus-black shadow-hard flex flex-col h-96">
      <div className={`${color} border-b-4 border-bauhaus-black p-4`}>
        <h4 className="font-black uppercase text-xl text-white drop-shadow-sm flex items-center justify-between">
           {title}
           {hasChanges ? (
             <span className="bg-white text-bauhaus-black text-xs px-2 py-0.5 rounded-full border border-bauhaus-black">
               {diff.added.length + diff.removed.length} changes
             </span>
           ) : (
             <span className="bg-white/20 text-white text-xs px-2 py-0.5">No changes</span>
           )}
        </h4>
      </div>
      
      <div className="flex-1 overflow-auto p-4 bg-gray-50">
        {!hasChanges && (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
            <AlertCircle className="w-8 h-8 mb-2" />
            <span className="text-xs font-bold uppercase">Identical</span>
          </div>
        )}
        
        <div className="space-y-1">
          {diff.added.map(name => (
            <div key={name} className="flex items-center gap-2 text-sm bg-green-100 border border-green-300 p-2 text-green-800">
               <Plus className="w-4 h-4 shrink-0" />
               <span className="font-medium break-all">{name}</span>
            </div>
          ))}
          
          {diff.removed.map(name => (
            <div key={name} className="flex items-center gap-2 text-sm bg-red-100 border border-red-300 p-2 text-red-800">
               <Minus className="w-4 h-4 shrink-0" />
               <span className="font-medium break-all line-through opacity-70">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
