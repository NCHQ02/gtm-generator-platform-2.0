
import React from 'react';
import { Tag, ChevronRight, LogOut, User as UserIcon, Cloud, CloudOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAppStore } from '../lib/store';

export const Header: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { project } = useAppStore();

  return (
    <header className="sticky top-0 bg-white z-40 border-b-4 border-bauhaus-black h-20 flex items-center shrink-0">
      <div className="w-full px-8 flex items-center justify-between">
        
        {/* Breadcrumbs - Bauhaus Style */}
        <div className="flex items-center gap-3">
           <div className="bg-bauhaus-blue text-white w-8 h-8 flex items-center justify-center border-2 border-bauhaus-black shadow-hard-sm">
              <Tag className="w-4 h-4" />
           </div>
           <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-sm">
              <span className="text-bauhaus-black opacity-50">Tools</span>
              <ChevronRight className="w-4 h-4 text-bauhaus-black" strokeWidth={3} />
              <span className="bg-bauhaus-yellow px-2 py-0.5 border-2 border-bauhaus-black">GTM Generator</span>
           </div>
        </div>
        
        {/* User Block */}
        <div className="flex items-center gap-4">
          
          {/* Cloud Status Indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-gray-50 border border-gray-200 rounded-sm">
             {project.isCloudSyncEnabled ? (
                 <>
                    <Cloud className="w-4 h-4 text-green-500" />
                    <span className="text-[10px] font-bold uppercase text-gray-500">Synced</span>
                 </>
             ) : (
                 <>
                    <CloudOff className="w-4 h-4 text-gray-400" />
                    <span className="text-[10px] font-bold uppercase text-gray-400">Local</span>
                 </>
             )}
          </div>

          <div className="flex items-center gap-3 pl-4 pr-2 py-1.5 bg-bauhaus-bg border-2 border-bauhaus-black hover:shadow-hard-sm transition-all group relative">
            
            {/* User Info */}
            <div className="flex items-center gap-3">
                {currentUser?.photoURL ? (
                    <img 
                        src={currentUser.photoURL} 
                        alt="User" 
                        className="w-8 h-8 rounded-full border-2 border-bauhaus-black"
                    />
                ) : (
                    <div className="w-8 h-8 bg-bauhaus-red border-2 border-bauhaus-black rounded-full flex items-center justify-center text-white">
                        <UserIcon className="w-4 h-4" />
                    </div>
                )}
                <div className="flex flex-col">
                    <span className="font-bold text-xs uppercase leading-none">{currentUser?.displayName || "User"}</span>
                    <span className="text-[10px] text-gray-500 font-mono">{currentUser?.email}</span>
                </div>
            </div>

            <div className="w-px h-6 bg-gray-300 mx-1"></div>

            {/* Logout Button */}
            <button 
                onClick={logout}
                className="p-1.5 hover:bg-bauhaus-red hover:text-white rounded-sm transition-colors"
                title="Sign Out"
            >
                <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
