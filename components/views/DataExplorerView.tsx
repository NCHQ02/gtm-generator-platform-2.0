
import React, { useState } from "react";
import {
  CheckCircle,
  AlertCircle,
  ChevronRight,
  FileSpreadsheet,
  ArrowLeft,
  UploadCloud,
  Settings,
  Database,
  Table,
  MousePointerClick,
  Eye,
  X,
  Columns,
  Rows
} from "lucide-react";
import { SheetSchema, SheetInfo } from "../../lib/types";
import { REQUIRED_TRACKING_COLUMNS } from "../../lib/validators";
import { motion, AnimatePresence } from "framer-motion";

// Fix framer-motion TS issue
const MotionDiv = motion.div as any;

interface DataExplorerViewProps {
  schema: SheetSchema;
  onContinue: (mapping: { tracking: string; config: string; variables: string }) => void;
  onBack?: () => void;
}

export const DataExplorerView: React.FC<DataExplorerViewProps> = ({
  schema,
  onContinue,
  onBack,
}) => {
  // --- STATE ---
  // Default Guesses
  const defaultTracking = schema.sheets.find(s => 
      s.sheetName.toLowerCase().includes("gtm") || 
      s.sheetName.toLowerCase().includes("track") ||
      s.sheetName.toLowerCase().includes("event")
  )?.sheetName || schema.sheets[0]?.sheetName || "";

  const defaultConfig = schema.sheets.find(s => s.sheetName === "Config")?.sheetName || "";
  const defaultVars = schema.sheets.find(s => s.sheetName === "Variables")?.sheetName || "";

  const [assignments, setAssignments] = useState({
    tracking: defaultTracking,
    config: defaultConfig,
    variables: defaultVars
  });

  const [previewSheet, setPreviewSheet] = useState<SheetInfo | null>(null);

  // --- VALIDATION HELPER ---
  const getTrackingValidation = () => {
    const sheet = schema.sheets.find(s => s.sheetName === assignments.tracking);
    if (!sheet) return { present: [], missing: REQUIRED_TRACKING_COLUMNS };

    const present = REQUIRED_TRACKING_COLUMNS.filter((col) =>
      sheet.headers.some((h) => h === col || h.toLowerCase() === col.toLowerCase())
    );
    const missing = REQUIRED_TRACKING_COLUMNS.filter(
      (col) => !sheet.headers.some((h) => h === col || h.toLowerCase() === col.toLowerCase())
    );
    return { present, missing };
  };

  const validation = getTrackingValidation();

  return (
    <div className="max-w-6xl mx-auto pt-12 px-6 pb-20 bg-bauhaus-bg">
      <div className="mb-10">
        {onBack && (
          <button
            onClick={onBack}
            className="text-sm font-bold uppercase tracking-wider text-bauhaus-black hover:text-bauhaus-blue mb-6 flex items-center gap-2 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Upload
          </button>
        )}
        <h2 className="text-5xl font-black uppercase tracking-tighter text-bauhaus-black mb-4">
          Data Explorer
        </h2>
        <p className="text-lg font-medium text-gray-700 max-w-2xl border-l-4 border-bauhaus-yellow pl-4">
          We found <strong>{schema.sheets.length} sheets</strong>. Please identify which sheet corresponds to each system role.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COL: RAW SHEET LIST */}
        <div className="lg:col-span-1">
           <h3 className="text-xl font-black uppercase mb-4 flex items-center gap-2">
             <div className="w-4 h-4 bg-bauhaus-blue border border-bauhaus-black"></div>
             Detected Sheets
           </h3>
           
           <div className="bg-white border-4 border-bauhaus-black shadow-hard flex flex-col">
              {schema.sheets.map((sheet, idx) => {
                  // Determine active roles for this sheet
                  const isTracking = assignments.tracking === sheet.sheetName;
                  const isConfig = assignments.config === sheet.sheetName;
                  const isVars = assignments.variables === sheet.sheetName;
                  
                  return (
                      <div key={idx} className="p-4 border-b-2 border-bauhaus-black last:border-b-0 hover:bg-gray-50 group transition-colors">
                          <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                  <FileSpreadsheet className="w-5 h-5 text-gray-400 group-hover:text-bauhaus-blue transition-colors" />
                                  <span className="font-bold text-bauhaus-black">{sheet.sheetName}</span>
                              </div>
                              <button 
                                onClick={() => setPreviewSheet(sheet)}
                                className="p-1.5 hover:bg-bauhaus-black hover:text-white rounded-full transition-all opacity-0 group-hover:opacity-100"
                                title="Quick Preview"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                          </div>
                          <div className="flex flex-wrap gap-1">
                              {isTracking && <span className="text-[10px] font-bold uppercase bg-bauhaus-yellow text-bauhaus-black px-2 py-0.5 border border-bauhaus-black">Primary</span>}
                              {isConfig && <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-800 px-2 py-0.5 border border-blue-800">Config</span>}
                              {isVars && <span className="text-[10px] font-bold uppercase bg-red-100 text-red-800 px-2 py-0.5 border border-red-800">Vars</span>}
                              {!isTracking && !isConfig && !isVars && <span className="text-[10px] font-bold uppercase text-gray-400 border border-gray-200 px-2 py-0.5">Unused</span>}
                          </div>
                      </div>
                  );
              })}
           </div>
        </div>

        {/* RIGHT COL: ASSIGNMENT & VALIDATION */}
        <div className="lg:col-span-2 space-y-8">
           
           {/* 1. ROLE ASSIGNMENT CARD */}
           <div className="bg-white border-4 border-bauhaus-black shadow-hard p-6">
               <h3 className="text-xl font-black uppercase mb-6 flex items-center gap-2">
                   <MousePointerClick className="w-5 h-5" />
                   Assign Roles
               </h3>
               
               <div className="space-y-6">
                   {/* Tracking Assignment */}
                   <div>
                       <label className="flex items-center gap-2 text-sm font-black uppercase text-bauhaus-black mb-2">
                           <div className="p-1 bg-bauhaus-yellow border border-bauhaus-black"><Table className="w-4 h-4" /></div>
                           Primary Source (Tracking Plan) <span className="text-red-500">*</span>
                       </label>
                       <select 
                           className="w-full border-2 border-bauhaus-black p-3 font-bold focus:bg-yellow-50 outline-none"
                           value={assignments.tracking}
                           onChange={(e) => setAssignments(prev => ({...prev, tracking: e.target.value}))}
                       >
                           <option value="" disabled>-- Select Sheet --</option>
                           {schema.sheets.map(s => (
                               <option key={s.sheetName} value={s.sheetName}>{s.sheetName} ({s.headers.length} cols)</option>
                           ))}
                       </select>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {/* Config Assignment */}
                       <div>
                           <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-600 mb-2">
                               <div className="p-1 bg-blue-100 border border-bauhaus-black"><Settings className="w-3 h-3" /></div>
                               System Config (Optional)
                           </label>
                           <select 
                               className="w-full border-2 border-gray-300 p-2 text-sm focus:border-bauhaus-black outline-none"
                               value={assignments.config}
                               onChange={(e) => setAssignments(prev => ({...prev, config: e.target.value}))}
                           >
                               <option value="">-- No Config Sheet --</option>
                               {schema.sheets.map(s => (
                                   <option key={s.sheetName} value={s.sheetName}>{s.sheetName}</option>
                               ))}
                           </select>
                       </div>

                       {/* Variables Assignment */}
                       <div>
                           <label className="flex items-center gap-2 text-xs font-black uppercase text-gray-600 mb-2">
                               <div className="p-1 bg-red-100 border border-bauhaus-black"><Database className="w-3 h-3" /></div>
                               Variables (Optional)
                           </label>
                           <select 
                               className="w-full border-2 border-gray-300 p-2 text-sm focus:border-bauhaus-black outline-none"
                               value={assignments.variables}
                               onChange={(e) => setAssignments(prev => ({...prev, variables: e.target.value}))}
                           >
                               <option value="">-- No Variables Sheet --</option>
                               {schema.sheets.map(s => (
                                   <option key={s.sheetName} value={s.sheetName}>{s.sheetName}</option>
                               ))}
                           </select>
                       </div>
                   </div>
               </div>
           </div>

           {/* 2. LIVE VALIDATION CARD */}
           {assignments.tracking && (
               <div className="bg-gray-50 border-4 border-bauhaus-black p-6 relative">
                   <div className="absolute top-0 left-0 bg-bauhaus-black text-white px-3 py-1 text-xs font-bold uppercase">
                       Preview Validation: {assignments.tracking}
                   </div>
                   
                   <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <div className="text-xs font-bold text-green-700 uppercase mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" /> Matched Columns ({validation.present.length})
                            </div>
                            <div className="space-y-1 pl-6">
                                {validation.present.map(col => (
                                    <div key={col} className="text-xs font-medium text-gray-600">{col}</div>
                                ))}
                                {validation.present.length === 0 && <span className="text-xs text-gray-400 italic">None</span>}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs font-bold text-red-700 uppercase mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" /> Missing Columns ({validation.missing.length})
                            </div>
                            <div className="space-y-1 pl-6">
                                {validation.missing.map(col => (
                                    <div key={col} className="text-xs font-medium text-gray-400 line-through decoration-red-500">{col}</div>
                                ))}
                                {validation.missing.length === 0 && <span className="text-xs text-gray-400 italic">All good!</span>}
                            </div>
                        </div>
                   </div>
               </div>
           )}

           {/* ACTIONS */}
           <div className="flex justify-end gap-4 pt-4">
                {onBack && (
                   <button
                      onClick={onBack}
                      className="px-6 py-4 font-bold uppercase tracking-wider text-sm border-2 border-bauhaus-black hover:bg-bauhaus-red hover:text-white transition-all flex items-center gap-2 bg-white"
                   >
                      <UploadCloud className="w-4 h-4" />
                      Re-upload
                   </button>
                 )}
                <button
                    onClick={() => onContinue(assignments)}
                    disabled={!assignments.tracking}
                    className={`
                        group px-8 py-4 font-black uppercase tracking-wider text-sm border-2 border-bauhaus-black shadow-hard flex items-center gap-3 transition-all
                        ${!assignments.tracking 
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none" 
                            : "bg-bauhaus-blue text-white hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"}
                    `}
                >
                    Confirm & Analyze
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                </button>
           </div>
        </div>
      </div>

      {/* --- PREVIEW MODAL --- */}
      <AnimatePresence>
        {previewSheet && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-12">
               <MotionDiv 
                 initial={{ opacity: 0 }} 
                 animate={{ opacity: 1 }} 
                 exit={{ opacity: 0 }}
                 onClick={() => setPreviewSheet(null)}
                 className="absolute inset-0 bg-bauhaus-black/90 backdrop-blur-sm"
               />
               
               <MotionDiv 
                 initial={{ opacity: 0, scale: 0.9, y: 20 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.9, y: 20 }}
                 className="bg-white w-full max-w-5xl max-h-full flex flex-col border-4 border-bauhaus-black shadow-[16px_16px_0px_0px_#f0c020] relative z-10"
               >
                   {/* Modal Header */}
                   <div className="bg-bauhaus-black text-white px-6 py-4 flex items-center justify-between shrink-0">
                       <div className="flex items-center gap-3">
                           <FileSpreadsheet className="w-6 h-6 text-bauhaus-yellow" />
                           <div>
                              <h3 className="text-2xl font-black uppercase tracking-wide leading-none">{previewSheet.sheetName}</h3>
                              <p className="text-[10px] font-mono opacity-70 mt-1">Quick Preview Mode</p>
                           </div>
                       </div>
                       <button onClick={() => setPreviewSheet(null)} className="hover:text-bauhaus-red transition-colors">
                           <X className="w-8 h-8" />
                       </button>
                   </div>

                   {/* Stats Bar */}
                   <div className="bg-gray-100 border-b-4 border-bauhaus-black px-6 py-2 flex gap-6 text-xs font-bold uppercase tracking-wider text-gray-500">
                      <div className="flex items-center gap-2">
                         <Columns className="w-4 h-4" />
                         <span className="text-bauhaus-black">{previewSheet.headers.length}</span> Columns
                      </div>
                      <div className="flex items-center gap-2">
                         <Rows className="w-4 h-4" />
                         <span>Showing First 3 Rows</span>
                      </div>
                   </div>

                   {/* Data Table */}
                   <div className="flex-1 overflow-auto p-6 bg-bauhaus-bg">
                      <div className="bg-white border-4 border-bauhaus-black shadow-hard-sm overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                              <thead>
                                  <tr>
                                      {previewSheet.headers.map((h, i) => (
                                          <th key={i} className="bg-bauhaus-black text-white px-4 py-3 text-xs font-bold uppercase whitespace-nowrap border-r border-gray-700 last:border-r-0 sticky top-0">
                                              {h}
                                          </th>
                                      ))}
                                  </tr>
                              </thead>
                              <tbody className="font-mono text-xs">
                                  {previewSheet.sampleRows.map((row, rIdx) => (
                                      <tr key={rIdx} className="border-b-2 border-gray-200 last:border-b-0 hover:bg-yellow-50">
                                          {previewSheet.headers.map((_, cIdx) => (
                                              <td key={cIdx} className="px-4 py-2 border-r-2 border-gray-200 last:border-r-0 text-bauhaus-black whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis">
                                                  {row[cIdx] !== undefined && row[cIdx] !== null ? String(row[cIdx]) : <span className="text-gray-300 italic">null</span>}
                                              </td>
                                          ))}
                                      </tr>
                                  ))}
                                  {previewSheet.sampleRows.length === 0 && (
                                      <tr>
                                          <td colSpan={previewSheet.headers.length} className="p-8 text-center text-gray-400 font-bold uppercase">
                                              Empty Sheet
                                          </td>
                                      </tr>
                                  )}
                              </tbody>
                          </table>
                      </div>
                   </div>

                   {/* Modal Footer */}
                   <div className="p-4 border-t-4 border-bauhaus-black bg-white flex justify-end">
                       <button 
                         onClick={() => setPreviewSheet(null)}
                         className="px-8 py-3 bg-bauhaus-black text-white font-bold uppercase tracking-wider hover:bg-bauhaus-blue transition-colors"
                       >
                           Close Preview
                       </button>
                   </div>
               </MotionDiv>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
};
