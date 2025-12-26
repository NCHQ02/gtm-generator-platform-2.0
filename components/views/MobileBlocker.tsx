
import React from "react";
import { motion } from "framer-motion";
import { Monitor, Smartphone, X, AlertTriangle, MousePointer2 } from "lucide-react";

// Fix TS for framer-motion
const MotionDiv = motion.div as any;

export const MobileBlocker: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] bg-bauhaus-bg overflow-hidden flex flex-col items-center justify-center p-6">
      
      {/* Background Decor */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
            backgroundImage: 'radial-gradient(#121212 2px, transparent 2px)',
            backgroundSize: '24px 24px'
        }}
      />
      
      {/* Animated Shapes */}
      <MotionDiv 
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute -top-20 -right-20 w-64 h-64 border-[12px] border-bauhaus-yellow rounded-full opacity-20"
      />
      <MotionDiv 
        animate={{ y: [0, 30, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-10 left-10 w-32 h-32 bg-bauhaus-blue border-4 border-bauhaus-black opacity-10 rotate-12"
      />

      {/* Main Card */}
      <div className="relative bg-white border-4 border-bauhaus-black shadow-[12px_12px_0px_0px_#121212] max-w-md w-full overflow-hidden">
        
        {/* Header */}
        <div className="bg-bauhaus-yellow text-bauhaus-black p-6 border-b-4 border-bauhaus-black flex justify-between items-center">
            <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 stroke-[3px]" />
                <h1 className="text-2xl font-black uppercase tracking-tighter leading-none">
                    Desktop<br/>Territory
                </h1>
            </div>
            <div className="bg-bauhaus-black text-white px-2 py-1 text-[10px] font-bold uppercase">
                Error 400: Viewport
            </div>
        </div>

        {/* Visualizer */}
        <div className="p-12 flex flex-col items-center justify-center bg-gray-50 border-b-4 border-bauhaus-black relative">
            <div className="relative">
                {/* Monitor (Correct) */}
                <Monitor className="w-32 h-32 text-bauhaus-black" strokeWidth={1.5} />
                <div className="absolute top-4 left-4 right-4 bottom-10 bg-blue-100 border-2 border-bauhaus-blue opacity-50"></div>
                
                {/* Mobile (Wrong) */}
                <div className="absolute -bottom-4 -right-4 bg-white border-2 border-bauhaus-black p-2 shadow-hard-sm rotate-12">
                    <Smartphone className="w-10 h-10 text-gray-400" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <X className="w-12 h-12 text-bauhaus-red" strokeWidth={4} />
                    </div>
                </div>
            </div>
        </div>

        {/* Content */}
        <div className="p-8 text-center space-y-4">
            <p className="text-lg font-bold text-bauhaus-black uppercase leading-tight">
                This workspace is designed for <span className="bg-bauhaus-blue text-white px-1">Pro</span> screens.
            </p>
            <p className="text-sm text-gray-600 font-medium leading-relaxed">
                The complex data tables and visualizers require a desktop environment to function correctly. Please switch to a larger device.
            </p>
        </div>

        {/* Footer */}
        <div className="p-4 bg-bauhaus-black text-white text-center">
            <p className="text-[10px] font-mono uppercase tracking-widest text-gray-400 flex items-center justify-center gap-2">
                <MousePointer2 className="w-3 h-3" />
                Return on Desktop
            </p>
        </div>

      </div>
    </div>
  );
};
