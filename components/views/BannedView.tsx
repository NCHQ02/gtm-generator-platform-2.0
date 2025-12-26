
import React from 'react';
import { motion } from 'framer-motion';
import { Ban, LogOut, ShieldAlert, AlertOctagon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

// Fix TS issues
const MotionDiv = motion.div as any;

export const BannedView: React.FC = () => {
  const { logout, currentUser } = useAuth();

  return (
    <div className="h-screen w-screen bg-bauhaus-bg flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Noise */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#D02020 1px, transparent 1px)', backgroundSize: '20px 20px' }} 
      />

      <MotionDiv 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white max-w-lg w-full border-4 border-bauhaus-red shadow-[16px_16px_0px_0px_#121212] relative z-10 flex flex-col"
      >
        <div className="bg-bauhaus-red text-white p-8 border-b-4 border-bauhaus-black flex items-center gap-4">
            <div className="bg-white text-bauhaus-red p-3 border-2 border-bauhaus-black shadow-hard-sm">
                <Ban size={32} strokeWidth={3} />
            </div>
            <div>
                <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">Access Denied</h1>
                <p className="text-xs font-bold uppercase tracking-widest opacity-80 mt-1">Account Suspended</p>
            </div>
        </div>

        <div className="p-8 space-y-6">
            <div className="bg-red-50 border-l-4 border-bauhaus-red p-4">
                <div className="flex items-center gap-2 text-bauhaus-red font-black uppercase text-sm mb-2">
                    <AlertOctagon size={16} />
                    System Message
                </div>
                <p className="text-sm font-medium text-gray-800 leading-relaxed">
                    Your account <strong>{currentUser?.email}</strong> has been deactivated or banned by the administrator.
                </p>
            </div>

            <div className="space-y-2">
                <p className="text-xs text-gray-500 uppercase font-bold">Why am I seeing this?</p>
                <ul className="text-sm text-gray-600 space-y-2 list-disc pl-4">
                    <li>Your trial period may have expired.</li>
                    <li>You may have violated the terms of service.</li>
                    <li>Your user profile was removed from the database.</li>
                </ul>
            </div>

            <button 
                onClick={logout}
                className="w-full bg-bauhaus-black text-white py-4 font-black uppercase tracking-wider border-2 border-bauhaus-black hover:bg-bauhaus-yellow hover:text-bauhaus-black transition-all flex items-center justify-center gap-2 shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
            >
                <LogOut size={18} />
                Sign Out
            </button>
        </div>

        <div className="bg-gray-100 p-3 text-center border-t-4 border-bauhaus-black">
            <div className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase text-gray-400">
                <ShieldAlert size={12} />
                Security Enforcement Protocol
            </div>
        </div>
      </MotionDiv>
    </div>
  );
};
