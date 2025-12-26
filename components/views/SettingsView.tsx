
import React, { useRef, useState } from "react";
import { useAppStore } from "../../lib/store";
import { useToast } from "../../lib/toast";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Bot, 
    ArrowRight, 
    Trash2, 
    Download, 
    Upload, 
    ShieldAlert, 
    Info, 
    Database,
    HardDrive,
    Lock,
    Cloud,
    CloudOff,
    ToggleLeft,
    ToggleRight,
    X,
    AlertTriangle,
    Loader2,
    UploadCloud,
    DownloadCloud,
    RefreshCw
} from "lucide-react";

// Fix for framer-motion TS issue
const MotionDiv = motion.div as any;

export const SettingsView: React.FC = () => {
    const { project, resetWorkspace, wipeCloudData, setView, importProjectState, toggleCloudSync, pushToCloud, pullFromCloud } = useAppStore();
    const { addToast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [includeSecrets, setIncludeSecrets] = useState(false);

    // --- DELETE MODAL STATE ---
    // deleteType: 'local' (Reset Workspace) | 'cloud' (Delete Cloud Backup)
    const [deleteType, setDeleteType] = useState<'local' | 'cloud' | null>(null);
    const [deleteStep, setDeleteStep] = useState<'idle' | 'warning' | 'verify'>('idle');
    const [deleteInput, setDeleteInput] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    // --- SYNC STATE ---
    const [isPushing, setIsPushing] = useState(false);
    const [isPulling, setIsPulling] = useState(false);
    const [isTogglingSync, setIsTogglingSync] = useState(false);

    const handleBackup = () => {
        // Create a shallow copy first
        const backupData = { ...project };
        
        // Strip sensitive data if toggle is off
        if (!includeSecrets) {
            backupData.apiKey = null;
        }

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `gtm_studio_backup_${new Date().toISOString().slice(0, 10)}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        
        addToast({ 
            type: 'success', 
            title: 'Backup Created', 
            message: includeSecrets 
                ? 'Backup contains sensitive API Key. Keep it safe.' 
                : 'Clean backup created (API Key excluded).' 
        });
    };

    const handleRestoreClick = () => {
        fileInputRef.current?.click();
    };

    const handleToggleSync = async () => {
        if (isTogglingSync) return;
        setIsTogglingSync(true);
        try {
            await toggleCloudSync(!project.isCloudSyncEnabled);
        } finally {
            setIsTogglingSync(false);
        }
    };

    const handleManualPush = async () => {
        setIsPushing(true);
        try {
            await pushToCloud();
            addToast({
                type: 'success',
                title: 'Manual Push Complete',
                message: 'Local workspace state has been pushed to cloud.'
            });
        } catch (e) {
            addToast({
                type: 'error',
                title: 'Push Failed',
                message: 'Could not push data to cloud.'
            });
        } finally {
            setIsPushing(false);
        }
    }

    const handleManualPull = async () => {
        setIsPulling(true);
        try {
            const found = await pullFromCloud();
            if (found) {
                addToast({
                    type: 'success',
                    title: 'Manual Pull Complete',
                    message: 'Cloud data has been loaded into workspace.'
                });
            } else {
                addToast({
                    type: 'warning',
                    title: 'Cloud Empty',
                    message: 'No saved data found in your cloud storage.'
                });
            }
        } catch (e) {
            addToast({
                type: 'error',
                title: 'Pull Failed',
                message: 'Could not retrieve data from cloud.'
            });
        } finally {
            setIsPulling(false);
        }
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target?.result as string);
                // Basic validation
                if (!json.aiStats || Array.isArray(json)) {
                    throw new Error("Invalid backup file format");
                }
                
                if (window.confirm("Restoring will overwrite your current workspace. Continue?")) {
                    importProjectState(json);
                    addToast({ type: 'success', title: 'Restore Complete', message: 'Workspace loaded from backup.' });
                }
            } catch (err) {
                addToast({ type: 'error', title: 'Restore Failed', message: 'Invalid JSON file.' });
            } finally {
                if (fileInputRef.current) fileInputRef.current.value = "";
            }
        };
        reader.readAsText(file);
    };
    
    // --- NEW DELETE LOGIC ---
    
    const openDeleteModal = (type: 'local' | 'cloud') => {
        setDeleteType(type);
        setDeleteStep('warning');
        setDeleteInput('');
    }

    const closeDeleteModal = () => {
        if (isDeleting) return;
        setDeleteType(null);
        setDeleteStep('idle');
        setDeleteInput('');
    }

    const handleConfirmDelete = async () => {
        if (deleteInput !== 'DELETE') return;
        
        setIsDeleting(true);
        // Simulate a small delay for dramatic effect
        await new Promise(r => setTimeout(r, 1000));
        
        if (deleteType === 'local') {
            await resetWorkspace();
            addToast({ 
                type: 'success', 
                title: 'Local Workspace Reset', 
                message: 'Browser storage has been cleared. Cloud data remains untouched.' 
            });
        } else if (deleteType === 'cloud') {
            try {
                await wipeCloudData();
                addToast({ 
                    type: 'success', 
                    title: 'Cloud Backup Deleted', 
                    message: 'Remote data has been removed and Sync disabled.' 
                });
            } catch (e) {
                addToast({ 
                    type: 'error', 
                    title: 'Deletion Failed', 
                    message: 'Could not delete cloud data.' 
                });
            }
        }
        
        setIsDeleting(false);
        setDeleteType(null);
        setDeleteStep('idle');
    }

    return (
        <div className="h-full overflow-y-auto p-10 bg-bauhaus-bg relative">
            <div className="max-w-5xl mx-auto pb-20">
                <div className="flex items-center gap-4 mb-10 border-b-4 border-bauhaus-black pb-6">
                    <div className="bg-bauhaus-black text-white p-3 shadow-hard-sm">
                        <HardDrive className="w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-5xl font-black uppercase tracking-tighter text-bauhaus-black leading-none">Settings</h2>
                        <p className="font-medium text-gray-500 mt-2">Manage application data, defaults, and system preferences.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    
                    {/* LEFT COL */}
                    <div className="space-y-10">
                        {/* Application Info */}
                        <div className="bg-white border-4 border-bauhaus-black shadow-hard p-8">
                            <h3 className="text-xl font-black uppercase mb-6 flex items-center gap-2">
                                <Info className="w-5 h-5 text-bauhaus-blue" />
                                App Info
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                    <span className="text-sm font-bold uppercase text-gray-500">Version</span>
                                    <span className="font-mono font-bold">1.2.0 (Bauhaus)</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                    <span className="text-sm font-bold uppercase text-gray-500">Storage Engine</span>
                                    <span className="font-mono font-bold text-bauhaus-blue">IndexedDB + Cloud</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold uppercase text-gray-500">License</span>
                                    <span className="font-mono font-bold">MIT Open Source</span>
                                </div>
                            </div>
                            
                            <div className="mt-6 bg-blue-50 border-2 border-bauhaus-blue p-4 flex items-start gap-3">
                                <Info className="w-5 h-5 text-bauhaus-blue shrink-0 mt-0.5" />
                                <p className="text-xs text-bauhaus-blue font-bold leading-relaxed">
                                    Data Privacy: Local storage is default. Cloud sync is optional and always strips sensitive API keys before upload.
                                </p>
                            </div>
                        </div>

                        {/* AI Config Redirect */}
                        <div className="bg-bauhaus-black text-white p-8 border-4 border-bauhaus-black shadow-hard hover:translate-y-[-4px] transition-transform">
                             <div className="flex justify-between items-start mb-4">
                                <Bot className="w-10 h-10 text-bauhaus-yellow" />
                                <span className="bg-bauhaus-yellow text-bauhaus-black text-[10px] font-bold uppercase px-2 py-1">Feature</span>
                             </div>
                             <h3 className="text-2xl font-black uppercase mb-2">AI Configuration</h3>
                             <p className="text-gray-400 text-sm mb-6">Manage API keys and check quotas for Gemini 2.5 integration.</p>
                             <button 
                                onClick={() => setView('ai-hub')}
                                className="w-full bg-white text-bauhaus-black py-3 font-black uppercase tracking-wider hover:bg-bauhaus-yellow transition-colors flex items-center justify-center gap-2"
                             >
                                Open AI Hub <ArrowRight className="w-4 h-4" strokeWidth={3} />
                             </button>
                        </div>
                    </div>

                    {/* RIGHT COL */}
                    <div className="space-y-10">
                        {/* Data Management (NEW) */}
                        <div className="bg-white border-4 border-bauhaus-black shadow-hard p-8 relative overflow-hidden">
                             <div className="absolute top-0 right-0 w-20 h-20 bg-bauhaus-yellow rounded-full translate-x-10 -translate-y-10 opacity-20"></div>
                             
                             <h3 className="text-xl font-black uppercase mb-6 flex items-center gap-2 relative z-10">
                                <Database className="w-5 h-5 text-bauhaus-yellow fill-bauhaus-black" />
                                Data Management
                             </h3>

                             {/* CLOUD SYNC TOGGLE */}
                             <div className="mb-8 bg-gray-50 relative z-10 space-y-3">
                                <div className="border-2 border-bauhaus-black p-4 bg-white flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 border-2 border-bauhaus-black ${project.isCloudSyncEnabled ? 'bg-green-400' : 'bg-gray-300'}`}>
                                            {project.isCloudSyncEnabled ? <Cloud className="w-5 h-5 text-bauhaus-black" /> : <CloudOff className="w-5 h-5 text-gray-500" />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold uppercase text-sm">Auto Sync</h4>
                                            <p className="text-[10px] text-gray-500">Real-time backup</p>
                                        </div>
                                    </div>
                                    <button onClick={handleToggleSync} disabled={isTogglingSync} className="disabled:opacity-50">
                                        {isTogglingSync ? (
                                            <Loader2 className="w-10 h-10 text-bauhaus-blue animate-spin p-2" />
                                        ) : (
                                            project.isCloudSyncEnabled 
                                                ? <ToggleRight className="w-10 h-10 fill-bauhaus-black text-bauhaus-yellow" /> 
                                                : <ToggleLeft className="w-10 h-10 text-gray-400" />
                                        )}
                                    </button>
                                </div>

                                {/* MANUAL SYNC BUTTONS */}
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={handleManualPush}
                                        disabled={isPushing || isPulling}
                                        className="border-2 border-bauhaus-black p-3 bg-bauhaus-black text-white hover:bg-bauhaus-blue transition-colors flex items-center justify-center gap-2 font-bold uppercase text-xs"
                                        title="Push Local Data to Cloud"
                                    >
                                        {isPushing ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                                        {isPushing ? "Pushing..." : "Push to Cloud"}
                                    </button>

                                    <button
                                        onClick={handleManualPull}
                                        disabled={isPushing || isPulling}
                                        className="border-2 border-bauhaus-black p-3 bg-white text-bauhaus-black hover:bg-bauhaus-yellow transition-colors flex items-center justify-center gap-2 font-bold uppercase text-xs"
                                        title="Pull Data from Cloud (Overwrites Local)"
                                    >
                                        {isPulling ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
                                        {isPulling ? "Pulling..." : "Pull from Cloud"}
                                    </button>
                                </div>

                                <div className="text-[10px] flex items-center gap-2 text-gray-500 pt-1">
                                    <ShieldAlert className="w-3 h-3" />
                                    <span>Manual sync does not enable auto-sync.</span>
                                </div>
                             </div>
                             
                             <p className="text-sm font-medium text-gray-500 mb-6 relative z-10">
                                Manual Backup & Restore
                             </p>

                             {/* Manual Backup Controls */}
                             <div className="relative z-10 mb-6 flex items-center gap-3 bg-gray-50 p-3 border-l-4 border-gray-300 w-full">
                                <div className="flex items-center h-5">
                                    <input 
                                        type="checkbox" 
                                        id="includeSecrets"
                                        className="w-4 h-4 text-bauhaus-black border-2 border-gray-400 rounded focus:ring-0 cursor-pointer"
                                        checked={includeSecrets}
                                        onChange={(e) => setIncludeSecrets(e.target.checked)}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="includeSecrets" className="text-xs font-black uppercase cursor-pointer select-none text-bauhaus-black flex items-center gap-1">
                                        Include API Key
                                        {includeSecrets && <Lock className="w-3 h-3 text-bauhaus-red" />}
                                    </label>
                                    <p className="text-[10px] text-gray-500 leading-tight">
                                        {includeSecrets ? "Warning: File will contain sensitive keys." : "Recommended for sharing."}
                                    </p>
                                </div>
                             </div>

                             <div className="grid grid-cols-2 gap-4 relative z-10">
                                <button
                                    onClick={handleBackup}
                                    className="flex flex-col items-center justify-center gap-2 py-6 border-2 border-bauhaus-black bg-gray-50 hover:bg-white hover:shadow-hard-sm transition-all group"
                                >
                                    <Download className="w-6 h-6 text-bauhaus-black group-hover:scale-110 transition-transform" />
                                    <span className="font-bold uppercase text-xs">Backup (.json)</span>
                                </button>
                                
                                <button
                                    onClick={handleRestoreClick}
                                    className="flex flex-col items-center justify-center gap-2 py-6 border-2 border-bauhaus-black bg-gray-50 hover:bg-white hover:shadow-hard-sm transition-all group"
                                >
                                    <Upload className="w-6 h-6 text-bauhaus-black group-hover:scale-110 transition-transform" />
                                    <span className="font-bold uppercase text-xs">Restore</span>
                                </button>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept=".json" 
                                    onChange={handleFileChange}
                                />
                             </div>
                        </div>

                        {/* Danger Zone (SPLIT) */}
                        <div className="bg-red-50 border-4 border-bauhaus-red shadow-hard p-8">
                            <h3 className="text-xl font-black uppercase mb-4 text-bauhaus-red flex items-center gap-2">
                                <ShieldAlert className="w-5 h-5" />
                                Danger Zone
                            </h3>
                            
                            {/* Reset Local */}
                            <div className="mb-6 border-b-2 border-red-200 pb-6">
                                <p className="mb-3 font-medium text-sm text-red-900/70">
                                    <strong>Reset Local Workspace:</strong> Clears the browser's IndexedDB. Returns to a blank slate on this device only. Does NOT delete Cloud data.
                                </p>
                                <button
                                    onClick={() => openDeleteModal('local')}
                                    className="w-full bg-white text-bauhaus-black border-2 border-bauhaus-black py-3 font-bold uppercase tracking-wider hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    Reset Local Only
                                </button>
                            </div>

                            {/* Delete Cloud */}
                            <div>
                                <p className="mb-3 font-medium text-sm text-red-900/70">
                                    <strong>Delete Cloud Backup:</strong> Permanently deletes your saved workspace from the Cloud server. Disables Auto-Sync.
                                </p>
                                <button
                                    onClick={() => openDeleteModal('cloud')}
                                    className="w-full bg-bauhaus-red text-white border-2 border-bauhaus-black shadow-hard-sm px-6 py-4 font-bold uppercase tracking-wider hover:translate-y-[2px] hover:shadow-none transition-all flex items-center justify-center gap-2"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete Cloud Backup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- CUSTOM DELETION MODAL --- */}
            <AnimatePresence>
                {deleteStep !== 'idle' && deleteType && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* BACKDROP */}
                        <MotionDiv 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeDeleteModal}
                            className="absolute inset-0 bg-bauhaus-black/80 backdrop-blur-sm"
                        />

                        {/* MODAL CONTAINER */}
                        <MotionDiv 
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            className="bg-white w-full max-w-lg border-4 border-bauhaus-black shadow-[20px_20px_0px_0px_#f0c020] relative z-10 flex flex-col overflow-hidden"
                        >
                            {/* Header */}
                            <div className="bg-bauhaus-red text-white p-6 border-b-4 border-bauhaus-black flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <AlertTriangle className="w-8 h-8 fill-white text-bauhaus-red" />
                                    <div>
                                        <h3 className="text-2xl font-black uppercase tracking-tighter leading-none">
                                            {deleteType === 'local' ? 'Reset Local' : 'Delete Cloud Data'}
                                        </h3>
                                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">
                                            {deleteStep === 'warning' ? 'Step 1 of 2' : 'Final Step'}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={closeDeleteModal} className="hover:rotate-90 transition-transform">
                                    <X className="w-6 h-6" strokeWidth={3} />
                                </button>
                            </div>

                            {/* Body Content */}
                            <div className="p-8 bg-bauhaus-bg">
                                {deleteStep === 'warning' ? (
                                    <div className="space-y-6">
                                        <p className="text-lg font-bold text-bauhaus-black leading-tight">
                                            {deleteType === 'local' 
                                                ? "This will wipe your current workspace from this browser."
                                                : "This will permanently destroy your backup on the Cloud."}
                                        </p>
                                        <div className="space-y-3">
                                            {deleteType === 'local' ? (
                                                <>
                                                    <div className="flex gap-3 items-start p-3 bg-red-50 border-2 border-red-200">
                                                        <div className="min-w-4 mt-1"><Trash2 className="w-4 h-4 text-bauhaus-red" /></div>
                                                        <p className="text-sm text-red-900 font-medium">Local IndexedDB will be cleared.</p>
                                                    </div>
                                                    <div className="flex gap-3 items-start p-3 bg-green-50 border-2 border-green-200">
                                                        <div className="min-w-4 mt-1"><Cloud className="w-4 h-4 text-green-700" /></div>
                                                        <p className="text-sm text-green-900 font-medium">Cloud data is SAFE. You can pull it again later.</p>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="flex gap-3 items-start p-3 bg-red-50 border-2 border-red-200">
                                                        <div className="min-w-4 mt-1"><CloudOff className="w-4 h-4 text-bauhaus-red" /></div>
                                                        <p className="text-sm text-red-900 font-medium">Cloud storage will be emptied. Sync will turn OFF.</p>
                                                    </div>
                                                    <div className="flex gap-3 items-start p-3 bg-green-50 border-2 border-green-200">
                                                        <div className="min-w-4 mt-1"><HardDrive className="w-4 h-4 text-green-700" /></div>
                                                        <p className="text-sm text-green-900 font-medium">Local data stays on this device.</p>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <p className="text-sm font-medium text-gray-600">
                                            To confirm this destructive action, please type the word <strong className="text-bauhaus-black">DELETE</strong> in the box below.
                                        </p>
                                        
                                        <div className="relative">
                                            <input 
                                                type="text" 
                                                placeholder="Type DELETE"
                                                className="w-full text-center text-2xl font-black uppercase tracking-widest p-4 border-4 border-bauhaus-black focus:outline-none focus:border-bauhaus-red transition-colors placeholder:text-gray-300"
                                                value={deleteInput}
                                                onChange={(e) => setDeleteInput(e.target.value)}
                                                disabled={isDeleting}
                                            />
                                            {deleteInput === 'DELETE' && !isDeleting && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500">
                                                    <ShieldAlert className="w-6 h-6" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer Actions */}
                            <div className="p-6 bg-white border-t-4 border-bauhaus-black flex justify-end gap-4">
                                <button 
                                    onClick={closeDeleteModal}
                                    disabled={isDeleting}
                                    className="px-6 py-3 font-bold uppercase text-sm border-2 border-bauhaus-black hover:bg-gray-100 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                
                                {deleteStep === 'warning' ? (
                                    <button 
                                        onClick={() => setDeleteStep('verify')}
                                        className="bg-bauhaus-black text-white px-6 py-3 font-bold uppercase text-sm border-2 border-bauhaus-black hover:bg-bauhaus-yellow hover:text-bauhaus-black transition-colors shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
                                    >
                                        Proceed
                                    </button>
                                ) : (
                                    <button 
                                        onClick={handleConfirmDelete}
                                        disabled={deleteInput !== 'DELETE' || isDeleting}
                                        className={`
                                            flex items-center gap-2 px-8 py-3 font-black uppercase text-sm border-2 border-bauhaus-black transition-all
                                            ${deleteInput === 'DELETE' 
                                                ? 'bg-bauhaus-red text-white shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]' 
                                                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'}
                                        `}
                                    >
                                        {isDeleting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" /> Deleting...
                                            </>
                                        ) : (
                                            <>
                                                <Trash2 className="w-4 h-4" /> Confirm
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </MotionDiv>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
