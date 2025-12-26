
import React, { useEffect, useRef, useState } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { ConnectView } from "./components/views/ConnectView";
import { StudioStep } from "./components/steps/StudioStep";
import { HistoryView } from "./components/views/HistoryView";
import { PreviewStep } from "./components/steps/PreviewStep";
import { HomeView } from "./components/views/HomeView";
import { AiHubView } from "./components/views/AiHubView";
import { SettingsView } from "./components/views/SettingsView";
import { GuideView } from "./components/views/GuideView";
import { LoginView } from "./components/views/LoginView";
import { AdminView } from "./components/views/AdminView";
import { BannedView } from "./components/views/BannedView";
import { SharedDownloadView } from "./components/views/SharedDownloadView";
import { MobileBlocker } from "./components/views/MobileBlocker"; // NEW IMPORT
import { Header } from "./components/Header";
import { ToastContainer } from "./components/ui/Toast";
import { useAppStore } from "./lib/store";
import { useToast } from "./lib/toast";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { storageService } from "./services/storage";

// Internal Component to handle Routing based on Auth
const MainContent = () => {
    const { currentUser, userProfile, loading } = useAuth();
    const { currentView, setView, loadProject, unloadProject, project, isHydrated } = useAppStore();
    const { addToast } = useToast();
    const prevDataRef = useRef<boolean>(false);
    
    // Check for Share ID
    const [shareId, setShareId] = useState<string | null>(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const sid = params.get('share_id');
        if (sid) {
            setShareId(sid);
        }
    }, []);

    // 1. Auth-based State Management
    useEffect(() => {
        if (!loading) {
            // Only load project if we have a valid user AND a valid profile AND NOT BANNED
            if (currentUser && userProfile && !userProfile.isBanned) {
                loadProject();
            } else {
                // User logged out OR banned: Wipe memory
                unloadProject();
            }
        }
    }, [loading, currentUser, userProfile]);

    // 2. Real-time Cloud Sync Subscription
    useEffect(() => {
        let unsubscribe: (() => void) | null = null;

        // Valid user + valid profile + synced + not banned
        if (currentUser && userProfile && !userProfile.isBanned && isHydrated && project.isCloudSyncEnabled) {
            unsubscribe = storageService.subscribeToProject((newState) => {
                const hasNewData = !!newState.currentData;
                
                if (!prevDataRef.current && hasNewData) {
                    addToast({
                        type: 'info',
                        title: 'Workspace Synced',
                        message: 'Data received from cloud.',
                        duration: 3000
                    });
                }
                prevDataRef.current = hasNewData;
                useAppStore.setState({ project: newState });
            });
        }

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [currentUser, userProfile, isHydrated, project.isCloudSyncEnabled]);

    // --- ROUTING LOGIC ---

    // A. PUBLIC SHARE ROUTE (Highest Priority)
    if (shareId) {
        return <SharedDownloadView shareId={shareId} />;
    }

    // B. Loading Screen
    // We wait for Auth loading AND Hydration (if logged in)
    if (loading || (currentUser && userProfile && !isHydrated && !userProfile.isBanned)) {
        return (
            <div className="h-screen w-screen bg-bauhaus-bg flex flex-col items-center justify-center">
                <div className="bg-white p-8 border-4 border-bauhaus-black shadow-hard flex flex-col items-center">
                    <div className="relative mb-4">
                        <div className="absolute inset-0 bg-bauhaus-blue opacity-20 blur-xl animate-pulse"></div>
                        <Loader2 className="w-12 h-12 text-bauhaus-black animate-spin relative z-10" />
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-widest text-bauhaus-black mb-2">System Initializing</h2>
                    <p className="text-xs font-mono text-gray-500">
                        {loading ? "Authenticating..." : "Syncing Workspace..."}
                    </p>
                </div>
            </div>
        );
    }

    // C. Force Login if not authenticated
    if (!currentUser) {
        return <LoginView />;
    }

    // D. BANNED CHECK
    // If user exists, but profile is either missing OR marked as banned
    if (currentUser && (!userProfile || userProfile.isBanned)) {
        return <BannedView />;
    }

    // E. Valid User - Render Main App
    return (
        <div className="flex h-screen bg-bauhaus-bg text-bauhaus-text font-sans overflow-hidden">
            <Sidebar />

            <div className="flex-1 flex flex-col relative overflow-hidden">
                <Header />

                <main className="flex-1 overflow-hidden relative">

                    {currentView === "home" && (
                        <HomeView onStart={() => setView("connect")} />
                    )}

                    {currentView === "ai-hub" && (
                        <AiHubView />
                    )}

                    {currentView === "guide" && (
                        <GuideView />
                    )}

                    {currentView === "connect" && (
                        <div className="h-full overflow-y-auto">
                            <ConnectView />
                        </div>
                    )}

                    {currentView === "workspace" && project.currentData && (
                        <StudioStep />
                    )}

                    {currentView === "result" && project.currentData && (
                        <PreviewStep />
                    )}

                    {currentView === "history" && (
                        <HistoryView />
                    )}

                    {currentView === "settings" && (
                        <SettingsView />
                    )}

                    {currentView === "admin" && (
                        <AdminView />
                    )}
                </main>
            </div>

            <ToastContainer />
        </div>
    );
};

function App() {
  return (
    <AuthProvider>
        {/* MOBILE BLOCKER: Visible only on small screens (< lg) */}
        <div className="lg:hidden">
            <MobileBlocker />
        </div>

        {/* MAIN APP: Visible only on large screens (>= lg) */}
        <div className="hidden lg:block h-full">
            <MainContent />
        </div>
    </AuthProvider>
  );
}

export default App;
