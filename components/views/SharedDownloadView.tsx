
import React, { useEffect, useState, useMemo } from "react";
import { storageService } from "../../services/storage";
import { 
    Download, 
    FileJson, 
    AlertTriangle, 
    Loader2, 
    CheckCircle, 
    Tag, 
    Zap, 
    Database, 
    Clock, 
    Hash, 
    Copy, 
    Info, 
    Box,
    ArrowRight,
    Link,
    FileSpreadsheet,
    Globe,
    ExternalLink
} from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "../../lib/toast";
import { GtmExport } from "../../lib/types";

// Fix framer motion TS issue by casting to any
const MotionDiv = motion.div as any;

interface SharedDownloadViewProps {
    shareId: string;
}

export const SharedDownloadView: React.FC<SharedDownloadViewProps> = ({ shareId }) => {
    const { addToast } = useToast();
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [errorMsg, setErrorMsg] = useState<string>("");
    const [fileData, setFileData] = useState<{ 
        jsonSnapshot: string, 
        fileName: string, 
        sourceType?: string, 
        sourceUrl?: string, 
        sourceName?: string 
    } | null>(null);
    const [parsedStats, setParsedStats] = useState<any>(null);

    useEffect(() => {
        const fetchShare = async () => {
            try {
                const data = await storageService.getPublicShare(shareId);
                if (data) {
                    setFileData(data);
                    
                    // 1. Dynamic Title Update
                    document.title = `Download: ${data.fileName} | GTM Studio`;

                    // 2. Parse JSON for Stats
                    try {
                        const json: GtmExport = JSON.parse(data.jsonSnapshot);
                        const cv = json.containerVersion;
                        setParsedStats({
                            containerName: cv.container?.name || "Unknown Container",
                            publicId: cv.container?.publicId || "GTM-????",
                            exportTime: json.exportTime,
                            tagCount: cv.tag?.length || 0,
                            triggerCount: cv.trigger?.length || 0,
                            variableCount: cv.variable?.length || 0,
                            fingerprint: cv.fingerprint
                        });
                    } catch (parseErr) {
                        console.warn("Could not parse snapshot for stats");
                    }

                    setStatus('ready');
                } else {
                    setErrorMsg("Link invalid or expired.");
                    setStatus('error');
                }
            } catch (e: any) {
                console.error("Fetch Share Error:", e);
                setErrorMsg(e.message || "Unknown Error");
                setStatus('error');
            }
        };
        fetchShare();

        // Cleanup title
        return () => {
            document.title = "GTM Json Generator";
        }
    }, [shareId]);

    const handleDownload = () => {
        if (!fileData) return;
        try {
            const blob = new Blob([fileData.jsonSnapshot], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileData.fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            addToast({ type: 'success', title: 'Downloading...', message: 'File saved to your device.' });
        } catch (e) {
            addToast({ type: 'error', title: 'Error', message: 'Could not create download blob.' });
        }
    };

    const copyShareLink = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        addToast({ type: 'success', title: 'Copied', message: 'Share link copied to clipboard.' });
    };

    // Helper Card Component
    const StatBox = ({ icon: Icon, label, value, color }: any) => (
        <div className={`flex items-center gap-3 p-3 border-2 border-bauhaus-black bg-white shadow-sm hover:-translate-y-1 transition-transform`}>
            <div className={`p-2 ${color} border border-bauhaus-black text-white`}>
                <Icon size={16} />
            </div>
            <div>
                <div className="text-xl font-black leading-none text-bauhaus-black">{value}</div>
                <div className="text-[10px] font-bold uppercase text-gray-500">{label}</div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-bauhaus-bg flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans">
            
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" 
                 style={{ 
                     backgroundImage: 'linear-gradient(#121212 1px, transparent 1px), linear-gradient(90deg, #121212 1px, transparent 1px)', 
                     backgroundSize: '40px 40px' 
                 }} 
            />
            
            {/* Branding Top Left */}
            <div className="absolute top-8 left-8 hidden md:flex items-center gap-2 z-20">
                <div className="w-8 h-8 bg-bauhaus-black text-white flex items-center justify-center font-black text-lg border-2 border-white shadow-hard-sm">G</div>
                <span className="font-bold uppercase tracking-widest text-bauhaus-black">GTM Studio</span>
            </div>

            <MotionDiv 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-4xl w-full relative z-10"
            >
                {status === 'loading' && (
                    <div className="bg-white border-4 border-bauhaus-black shadow-hard p-12 text-center max-w-md mx-auto">
                        <Loader2 className="w-12 h-12 animate-spin text-bauhaus-blue mx-auto mb-4" />
                        <h2 className="text-xl font-black uppercase tracking-tight">Retrieving Data...</h2>
                        <p className="text-sm text-gray-500 mt-2">Connecting to secure storage</p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="bg-red-50 border-4 border-bauhaus-red shadow-hard p-8 text-center max-w-md mx-auto">
                        <AlertTriangle className="w-16 h-16 text-bauhaus-red mx-auto mb-4" />
                        <h2 className="text-2xl font-black uppercase text-bauhaus-red mb-2">Access Denied</h2>
                        <p className="font-medium text-gray-800 mb-6">{errorMsg}</p>
                        <button 
                            onClick={() => window.location.href = '/'}
                            className="bg-bauhaus-black text-white px-6 py-3 font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors"
                        >
                            Back to Home
                        </button>
                    </div>
                )}

                {status === 'ready' && fileData && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        
                        {/* LEFT: FILE CARD */}
                        <div className="flex flex-col gap-6">
                            <div className="bg-white border-4 border-bauhaus-black shadow-[16px_16px_0px_0px_#121212] overflow-hidden">
                                {/* Header */}
                                <div className="bg-bauhaus-black text-white p-6 border-b-4 border-bauhaus-black">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="bg-bauhaus-yellow text-bauhaus-black px-3 py-1 text-xs font-black uppercase tracking-widest border border-white shadow-sm">
                                            Shared File
                                        </div>
                                        <FileJson className="w-8 h-8 text-white opacity-50" />
                                    </div>
                                    <h1 className="text-2xl md:text-3xl font-black uppercase leading-tight break-words mb-2">
                                        {fileData.fileName}
                                    </h1>
                                    <div className="flex items-center gap-2 text-xs font-mono opacity-80">
                                        <Clock className="w-3 h-3" />
                                        {parsedStats?.exportTime ? new Date(parsedStats.exportTime).toLocaleString() : "Recently"}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-8 bg-gray-50">
                                    <div className="space-y-4">
                                        <button 
                                            onClick={handleDownload}
                                            className="w-full bg-bauhaus-blue text-white py-4 font-black uppercase tracking-wider text-lg border-2 border-bauhaus-black shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all flex items-center justify-center gap-3 group"
                                        >
                                            <Download className="w-6 h-6 group-hover:scale-110 transition-transform" /> 
                                            Download JSON
                                        </button>

                                        <button 
                                            onClick={copyShareLink}
                                            className="w-full bg-white text-bauhaus-black py-3 font-bold uppercase tracking-wider text-sm border-2 border-bauhaus-black hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Copy className="w-4 h-4" /> Copy Link
                                        </button>
                                    </div>

                                    <div className="mt-8 pt-6 border-t-2 border-gray-200 flex items-center justify-center gap-2 text-green-700 text-xs font-bold uppercase">
                                        <CheckCircle className="w-4 h-4" />
                                        Verified GTM Format
                                    </div>
                                </div>
                            </div>

                            {/* SOURCE ORIGIN CARD (NEW) */}
                            {fileData.sourceType && (
                                <div className="bg-white border-4 border-bauhaus-black shadow-hard p-0 overflow-hidden">
                                    <div className="bg-gray-100 px-4 py-2 border-b-2 border-bauhaus-black flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase text-gray-500">Source Origin</span>
                                        {fileData.sourceType === 'excel' && <FileSpreadsheet className="w-4 h-4 text-green-600" />}
                                        {fileData.sourceType === 'google-sheet' && <Link className="w-4 h-4 text-blue-600" />}
                                        {fileData.sourceType === 'ai-scan' && <Globe className="w-4 h-4 text-purple-600" />}
                                    </div>
                                    <div className="p-4 bg-white">
                                        {(fileData.sourceType === 'google-sheet' || fileData.sourceType === 'ai-scan') && fileData.sourceUrl ? (
                                            <div className="flex flex-col gap-1">
                                                <span className="text-xs font-bold uppercase mb-1">
                                                    {fileData.sourceType === 'google-sheet' ? 'Imported from Google Sheet' : 'Scanned from Website'}
                                                </span>
                                                <a 
                                                    href={fileData.sourceUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-sm font-medium text-bauhaus-blue hover:underline break-all bg-blue-50 p-2 border border-blue-100 rounded-sm"
                                                >
                                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                                    {fileData.sourceUrl}
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <div className="bg-green-100 p-2 border border-green-300">
                                                    <FileSpreadsheet className="w-5 h-5 text-green-700" />
                                                </div>
                                                <div>
                                                    <span className="text-xs font-bold uppercase text-gray-500 block">Local Import</span>
                                                    <span className="text-sm font-bold text-bauhaus-black">{fileData.sourceName || "Excel File"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Mobile only stats hint */}
                            <div className="md:hidden text-center text-xs font-bold text-gray-400 uppercase">
                                Scroll down for details
                            </div>
                        </div>

                        {/* RIGHT: DETAILS & STATS */}
                        <div className="space-y-6">
                            
                            {/* 1. Container Info */}
                            {parsedStats && (
                                <div className="bg-white border-4 border-bauhaus-black shadow-hard p-6">
                                    <h3 className="text-lg font-black uppercase mb-4 flex items-center gap-2 border-b-4 border-bauhaus-yellow pb-2 inline-block">
                                        <Box className="w-5 h-5" /> Container Overview
                                    </h3>
                                    
                                    <div className="mb-6">
                                        <div className="text-xs font-bold uppercase text-gray-500 mb-1">Public ID</div>
                                        <div className="font-mono text-xl font-bold text-bauhaus-blue bg-blue-50 p-2 border border-blue-200 inline-block">
                                            {parsedStats.publicId}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <StatBox icon={Tag} label="Tags" value={parsedStats.tagCount} color="bg-bauhaus-blue" />
                                        <StatBox icon={Zap} label="Triggers" value={parsedStats.triggerCount} color="bg-bauhaus-yellow" />
                                        <StatBox icon={Database} label="Variables" value={parsedStats.variableCount} color="bg-bauhaus-red" />
                                        <StatBox icon={Hash} label="Checksum" value={parsedStats.fingerprint ? "Valid" : "None"} color="bg-gray-800" />
                                    </div>
                                </div>
                            )}

                            {/* 2. Import Instructions */}
                            <div className="bg-bauhaus-black text-white border-4 border-bauhaus-black shadow-hard p-6 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Info size={100} />
                                </div>
                                <h3 className="text-lg font-black uppercase mb-4 flex items-center gap-2 text-bauhaus-yellow">
                                    <ArrowRight className="w-5 h-5" /> How to Import
                                </h3>
                                <ol className="space-y-3 text-sm font-medium relative z-10">
                                    <li className="flex gap-3">
                                        <span className="bg-white text-bauhaus-black w-5 h-5 flex items-center justify-center font-bold text-xs rounded-sm shrink-0">1</span>
                                        <span>Download the JSON file.</span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="bg-white text-bauhaus-black w-5 h-5 flex items-center justify-center font-bold text-xs rounded-sm shrink-0">2</span>
                                        <span>Go to GTM Admin {'>'} Import Container.</span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="bg-white text-bauhaus-black w-5 h-5 flex items-center justify-center font-bold text-xs rounded-sm shrink-0">3</span>
                                        <span>Select file & Choose Workspace.</span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="bg-bauhaus-red text-white w-5 h-5 flex items-center justify-center font-bold text-xs rounded-sm shrink-0">!</span>
                                        <span className="text-bauhaus-yellow">Choose "Merge" to avoid data loss.</span>
                                    </li>
                                </ol>
                            </div>

                            <div className="text-right">
                                <a href="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase text-gray-500 hover:text-bauhaus-black hover:underline">
                                    Create your own file <ArrowRight className="w-3 h-3" />
                                </a>
                            </div>
                        </div>

                    </div>
                )}
            </MotionDiv>
            
            {/* Footer */}
            <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">Secure Transfer Protocol</p>
            </div>
        </div>
    );
};
