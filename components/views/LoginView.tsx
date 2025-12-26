import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, ArrowRight, ShieldCheck, Lock, Key, Mail, AlertTriangle } from 'lucide-react';

// Fix TypeScript error regarding className on motion components
const MotionDiv = motion.div as any;

export const LoginView: React.FC = () => {
  const { login } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
        setError("Vui lòng nhập đầy đủ Email và Mật khẩu.");
        return;
    }

    setIsLoggingIn(true);
    setError(null);
    
    try {
      await login(email, password);
      // Auth state change will redirect automatically via App.tsx
    } catch (err: any) {
      console.error("Login Error:", err);
      // Mapping Firebase Error Codes
      let msg = "Đăng nhập thất bại.";
      
      const code = err.code || "";
      if (code === 'auth/invalid-email') {
          msg = "Email không hợp lệ.";
      } else if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
          msg = "Email hoặc mật khẩu không chính xác.";
      } else if (code === 'auth/too-many-requests') {
          msg = "Quá nhiều lần thử thất bại. Vui lòng thử lại sau.";
      } else if (err.message) {
          msg = `Error: ${err.message}`;
      }

      setError(msg);
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-bauhaus-bg overflow-hidden relative flex items-center justify-center p-6">
      
      {/* --- BACKGROUND DECORATION --- */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
            backgroundImage: 'radial-gradient(#121212 2px, transparent 2px)',
            backgroundSize: '30px 30px'
        }}
      />
      
      {/* Animated Shapes */}
      <MotionDiv 
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute -top-20 -left-20 w-96 h-96 bg-bauhaus-yellow rounded-full border-4 border-bauhaus-black opacity-20"
      />
      <MotionDiv 
         animate={{ y: [0, -50, 0] }}
         transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
         className="absolute bottom-10 right-10 w-64 h-64 bg-bauhaus-blue rotate-45 border-4 border-bauhaus-black opacity-20"
      />

      {/* --- LOGIN CARD --- */}
      <MotionDiv 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white max-w-md w-full border-4 border-bauhaus-black shadow-[16px_16px_0px_0px_#121212] relative z-10 flex flex-col"
      >
        {/* Header */}
        <div className="bg-bauhaus-black text-white p-8 pb-6 border-b-4 border-bauhaus-black text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
                <Lock size={120} />
            </div>
            <div className="relative z-10">
                <div className="inline-block bg-bauhaus-red px-3 py-1 text-xs font-black uppercase tracking-widest mb-4 border border-white">
                    Internal Tool
                </div>
                <h1 className="text-5xl font-black uppercase tracking-tighter leading-none mb-2">
                    GTM<br/>Studio
                </h1>
            </div>
        </div>

        {/* Content */}
        <div className="p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                
                <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-gray-500">Email Address</label>
                    <div className="relative group">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-bauhaus-black" />
                        <input 
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border-2 border-bauhaus-black p-3 pl-10 font-bold focus:bg-blue-50 focus:outline-none transition-colors"
                            placeholder="admin@example.com"
                            disabled={isLoggingIn}
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-gray-500">Password</label>
                    <div className="relative group">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-bauhaus-black" />
                        <input 
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border-2 border-bauhaus-black p-3 pl-10 font-bold focus:bg-blue-50 focus:outline-none transition-colors"
                            placeholder="••••••••"
                            disabled={isLoggingIn}
                        />
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-bauhaus-red p-3 text-xs text-red-900 font-bold w-full break-words">
                        <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Login Failed</span>
                        </div>
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full group relative bg-bauhaus-black text-white mt-4 border-2 border-bauhaus-black py-4 px-6 font-black uppercase tracking-wider text-sm hover:bg-bauhaus-yellow hover:text-bauhaus-black transition-all shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] flex items-center justify-center gap-3 overflow-hidden"
                >
                    {isLoggingIn ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <span className="relative z-10">Access Workspace</span>
                    )}
                    {!isLoggingIn && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={3} />}
                </button>
            </form>

            <div className="mt-8 pt-6 border-t-2 border-gray-100 w-full flex items-center justify-center gap-6 text-gray-400">
                <div className="flex items-center gap-1.5" title="Secure Auth">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">Restricted Area</span>
                </div>
            </div>

        </div>
      </MotionDiv>

      {/* Footer Branding */}
      <div className="absolute bottom-6 text-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
          Authorized Personnel Only
      </div>

    </div>
  );
};