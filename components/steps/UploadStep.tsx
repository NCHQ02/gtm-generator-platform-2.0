
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Loader2, FileSpreadsheet, Link, ArrowRight, Code2, ScanSearch, Globe, FileCode } from 'lucide-react';

const MotionDiv = motion.div as any;

interface UploadStepProps {
  isProcessing: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUrlSubmit: (url: string) => void;
  onHtmlSubmit?: (input: string) => void; // input can be URL or HTML
  error?: string | null;
}

export const UploadStep: React.FC<UploadStepProps> = ({ isProcessing, onUpload, onUrlSubmit, onHtmlSubmit, error }) => {
  const [mode, setMode] = useState<'file' | 'url' | 'html'>('file');
  const [url, setUrl] = useState('');
  
  // HTML Scan State
  const [scanType, setScanType] = useState<'website' | 'raw'>('website');
  const [scanInput, setScanInput] = useState('');

  const [isDragging, setIsDragging] = useState(false);

  const handleUrlSubmit = () => {
    if (!url.trim()) return;
    onUrlSubmit(url);
  };

  const handleScanSubmit = () => {
      if(!scanInput.trim() || !onHtmlSubmit) return;
      onHtmlSubmit(scanInput);
  }

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const event = {
        target: { files: [file] }
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      onUpload(event);
    }
  }, [onUpload]);

  return (
    <div className="w-full relative">
      
      {/* 1. INDUSTRIAL TABS */}
      <div className="flex mb-8 border-b-4 border-gray-100 overflow-x-auto">
        <button
            onClick={() => setMode('file')}
            className={`
                px-6 py-3 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all relative top-1 border-b-4 whitespace-nowrap
                ${mode === 'file' 
                    ? 'text-bauhaus-black border-bauhaus-black bg-white' 
                    : 'text-gray-400 border-transparent hover:text-bauhaus-black'}
            `}
        >
            <Upload className="w-4 h-4" strokeWidth={3} /> Local File
        </button>
        <button
            onClick={() => setMode('url')}
            className={`
                px-6 py-3 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all relative top-1 border-b-4 whitespace-nowrap
                ${mode === 'url' 
                    ? 'text-bauhaus-blue border-bauhaus-blue bg-white' 
                    : 'text-gray-400 border-transparent hover:text-bauhaus-black'}
            `}
        >
            <Link className="w-4 h-4" strokeWidth={3} /> Remote Sheet
        </button>
        <button
            onClick={() => setMode('html')}
            className={`
                px-6 py-3 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all relative top-1 border-b-4 whitespace-nowrap
                ${mode === 'html' 
                    ? 'text-bauhaus-red border-bauhaus-red bg-white' 
                    : 'text-gray-400 border-transparent hover:text-bauhaus-black'}
            `}
        >
            <Code2 className="w-4 h-4" strokeWidth={3} /> AI Auto-Scan
        </button>
      </div>

      {/* 2. MAIN CONTENT AREA */}
      <div className="relative min-h-[200px]">
         <AnimatePresence mode="wait">
            {isProcessing ? (
                <MotionDiv 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-white z-20"
                >
                    <div className="relative mb-4">
                        <div className="absolute inset-0 bg-bauhaus-blue opacity-20 blur-xl animate-pulse"></div>
                        <Loader2 className="w-12 h-12 text-bauhaus-black animate-spin relative z-10" />
                    </div>
                    <span className="text-sm font-black uppercase tracking-widest text-bauhaus-black animate-pulse">Processing Data...</span>
                </MotionDiv>
            ) : mode === 'file' ? (
                <MotionDiv
                    key="file"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                >
                    <div 
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDrop}
                        className={`
                            group relative flex flex-col items-center justify-center p-10 border-4 border-dashed transition-all cursor-pointer bg-gray-50
                            ${isDragging 
                                ? 'border-bauhaus-blue bg-blue-50' 
                                : 'border-gray-300 hover:border-bauhaus-black hover:bg-white'
                            }
                        `}
                    >
                        <input 
                            type="file" 
                            accept=".xlsx, .xls, .csv" 
                            onChange={onUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        
                        <div className={`
                            w-16 h-16 mb-4 transition-transform duration-300 flex items-center justify-center bg-white border-2 border-bauhaus-black shadow-hard-sm
                            ${isDragging ? 'rotate-12 scale-110' : 'group-hover:scale-110'}
                        `}>
                            <FileSpreadsheet className="w-8 h-8 text-bauhaus-black" strokeWidth={1.5} />
                        </div>
                        
                        <div className="text-center space-y-1">
                            <h3 className="text-lg font-black uppercase text-bauhaus-black">
                                {isDragging ? "Drop to Upload" : "Select Tracking Plan"}
                            </h3>
                            <p className="text-xs font-mono text-gray-500 uppercase tracking-tight">
                                .XLSX or .CSV (Max 5MB)
                            </p>
                        </div>
                    </div>
                </MotionDiv>
            ) : mode === 'url' ? (
                <MotionDiv
                    key="url"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                >
                     <div className="bg-blue-50 border-l-4 border-bauhaus-blue p-4 mb-6">
                        <div className="text-xs text-bauhaus-blue font-bold uppercase leading-relaxed">
                            Requirement: Sheet must be Public
                        </div>
                     </div>

                     <div className="group relative">
                        <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Google Sheet Link</label>
                        <input 
                            type="text" 
                            placeholder="https://docs.google.com/spreadsheets/d/..." 
                            className="w-full p-4 border-4 border-gray-200 font-mono text-sm focus:border-bauhaus-black focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                        />
                     </div>

                     <button 
                        onClick={handleUrlSubmit}
                        disabled={!url}
                        className={`
                            w-full mt-6 py-4 font-black uppercase tracking-wider text-sm border-2 border-bauhaus-black transition-all flex items-center justify-center gap-2
                            ${url 
                                ? 'bg-bauhaus-black text-white shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]' 
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'}
                        `}
                     >
                        Initiate Fetch <ArrowRight className="w-4 h-4" strokeWidth={3} />
                     </button>
                </MotionDiv>
            ) : (
                <MotionDiv
                    key="html"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                >
                    {/* Toggle Switch */}
                    <div className="flex justify-end mb-4">
                        <button 
                            onClick={() => {
                                setScanType(scanType === 'website' ? 'raw' : 'website');
                                setScanInput('');
                            }}
                            className="text-[10px] font-bold uppercase underline text-gray-500 hover:text-bauhaus-black"
                        >
                            {scanType === 'website' ? "Switch to Manual Source Code Paste" : "Switch to Website URL Scan"}
                        </button>
                    </div>

                    <div className="bg-red-50 border-l-4 border-bauhaus-red p-4 mb-6">
                        <div className="text-xs text-bauhaus-red font-bold uppercase leading-relaxed flex items-center gap-2">
                           <ScanSearch className="w-4 h-4" /> 
                           {scanType === 'website' ? 'AI Website Scanner' : 'Manual Source Analysis'}
                        </div>
                        <p className="text-[10px] text-red-800 mt-1 leading-relaxed">
                            {scanType === 'website' 
                                ? "Enter your website URL. We will try to fetch the structure using a public proxy. Note: Some complex sites may block this." 
                                : "Paste your website's HTML source code (Right click > View Source). Useful if the URL scanner is blocked."}
                        </p>
                     </div>

                     <div className="group relative">
                        <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">
                            {scanType === 'website' ? 'Website URL' : 'HTML Source Code'}
                        </label>
                        
                        {scanType === 'website' ? (
                            <div className="relative">
                                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input 
                                    type="text"
                                    placeholder="https://www.example.com" 
                                    className="w-full p-4 pl-12 border-4 border-gray-200 font-mono text-sm focus:border-bauhaus-black focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                                    value={scanInput}
                                    onChange={(e) => setScanInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleScanSubmit()}
                                />
                            </div>
                        ) : (
                            <textarea 
                                placeholder="<html><body>...</body></html>" 
                                className="w-full p-4 h-40 border-4 border-gray-200 font-mono text-xs focus:border-bauhaus-black focus:outline-none transition-colors bg-gray-50 focus:bg-white resize-none"
                                value={scanInput}
                                onChange={(e) => setScanInput(e.target.value)}
                            />
                        )}
                     </div>

                     <button 
                        onClick={handleScanSubmit}
                        disabled={!scanInput}
                        className={`
                            w-full mt-6 py-4 font-black uppercase tracking-wider text-sm border-2 border-bauhaus-black transition-all flex items-center justify-center gap-2
                            ${scanInput 
                                ? 'bg-bauhaus-black text-white shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]' 
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'}
                        `}
                     >
                        {scanType === 'website' ? <Globe className="w-4 h-4" /> : <FileCode className="w-4 h-4" />}
                        {scanType === 'website' ? 'Fetch & Analyze' : 'Analyze Source'}
                     </button>
                </MotionDiv>
            )}
         </AnimatePresence>
      </div>

      {/* ERROR MESSAGE TOAST (Inline) */}
      <AnimatePresence>
        {error && (
          <MotionDiv 
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-red-50 text-bauhaus-red border-2 border-bauhaus-red p-3 flex items-start gap-3 text-xs font-bold shadow-hard-sm">
                <div className="bg-bauhaus-red text-white p-0.5 rounded-full shrink-0">
                    <ArrowRight className="w-3 h-3 rotate-45" />
                </div>
                <p className="leading-snug">{error}</p>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>
    </div>
  );
};
