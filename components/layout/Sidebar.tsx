
import React from "react";
import { LayoutGrid, History, Settings, Link, Database, Triangle, Square, Circle, Home, Bot, BookOpen, Shield } from "lucide-react";
import { useAppStore, View } from "../../lib/store";
import { useAuth } from "../../contexts/AuthContext";

export const Sidebar: React.FC = () => {
  const { currentView, setView, project } = useAppStore();
  const { userProfile } = useAuth();
  const hasSource = !!project.currentData;
  const isAdmin = userProfile?.role === 'admin';

  const onChangeView = (view: View) => {
    setView(view);
  };

  const NavItem = ({
    view,
    icon: Icon,
    label,
    disabled = false,
    inverse = false,
  }: {
    view: View;
    icon: any;
    label: string;
    disabled?: boolean;
    inverse?: boolean;
  }) => {
    const isActive = currentView === view;
    
    const isActuallyActive = isActive || (view === 'workspace' && currentView === 'result');

    const textColorClass = isActuallyActive 
        ? "text-bauhaus-black" 
        : inverse 
            ? "text-white hover:text-bauhaus-black" 
            : "text-bauhaus-black";

    const iconClass = isActuallyActive
        ? "bg-bauhaus-black text-bauhaus-yellow border-bauhaus-black"
        : inverse
            ? "bg-bauhaus-black text-white border-white group-hover:bg-bauhaus-black group-hover:text-white group-hover:border-bauhaus-black"
            : "bg-white text-bauhaus-black border-bauhaus-black group-hover:bg-bauhaus-black group-hover:text-white";

    return (
      <button
        onClick={() => !disabled && onChangeView(view)}
        disabled={disabled}
        className={`
          group w-full flex items-center gap-4 px-4 py-3 text-base font-bold uppercase tracking-wide transition-all duration-200 border-2 border-transparent
          ${textColorClass}
          ${
            isActuallyActive
              ? "bg-bauhaus-yellow border-bauhaus-black shadow-hard-sm translate-x-1"
              : "hover:bg-white hover:border-bauhaus-black hover:translate-x-1"
          }
          ${disabled ? "opacity-40 cursor-not-allowed hover:translate-x-0 hover:bg-transparent hover:border-transparent" : "cursor-pointer"}
        `}
      >
        <div className={`
           w-8 h-8 flex items-center justify-center border-2
           ${iconClass}
           transition-colors
        `}>
           <Icon className="w-5 h-5" strokeWidth={2.5} />
        </div>
        {label}
      </button>
    );
  };

  return (
    <div className="w-72 bg-bauhaus-bg border-r-4 border-bauhaus-black h-screen flex flex-col shrink-0 z-20">
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b-4 border-bauhaus-black bg-white cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => onChangeView('home')}>
        <div className="flex items-center gap-2">
           {/* Bauhaus Shapes */}
           <div className="flex items-center">
              <div className="w-4 h-4 bg-bauhaus-red border border-bauhaus-black rounded-full"></div>
              <div className="w-4 h-4 bg-bauhaus-blue border border-bauhaus-black"></div>
              <div className="w-4 h-4 bg-bauhaus-yellow border border-bauhaus-black rotate-45"></div>
           </div>
           
           {/* Logo Image replacing text */}
           <img 
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS13EiVl0AvNT4h7EH48kxS_gtyw6UiYE3sTQ&s" 
              alt="GTM Generator Logo" 
              className="h-16 ml-3 object-contain"
           />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-8 px-4 space-y-2">
        <div className="px-2 mb-4">
           <span className="bg-bauhaus-black text-white px-2 py-1 text-xs font-bold uppercase tracking-widest">Menu</span>
        </div>
        
        <NavItem view="home" icon={Home} label="Home" />
        <NavItem view="connect" icon={Link} label="Source" />
        <NavItem
          view="workspace"
          icon={Database}
          label="Workspace"
          disabled={!hasSource}
        />
        <NavItem view="history" icon={History} label="History" />
        <NavItem view="ai-hub" icon={Bot} label="AI Central" />
        
        {isAdmin && (
            <div className="pt-4 mt-4 border-t-2 border-gray-300">
                <NavItem view="admin" icon={Shield} label="Admin" />
            </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t-4 border-bauhaus-black bg-bauhaus-black text-white">
        <NavItem view="guide" icon={BookOpen} label="Tool Guide" inverse={true} />
        <NavItem view="settings" icon={Settings} label="Settings" inverse={true} />
        <div className="mt-4 flex justify-between items-center px-2">
           <span className="text-xs font-mono opacity-60">© 2025 HOANG QUY</span>
           <div className="flex gap-1">
              <Circle className="w-2 h-2 fill-bauhaus-red text-transparent" />
              <Square className="w-2 h-2 fill-bauhaus-blue text-transparent" />
              <Triangle className="w-2 h-2 fill-bauhaus-yellow text-transparent" />
           </div>
        </div>
      </div>
    </div>
  );
};
