import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, AlertTriangle, CheckCircle, Terminal, Info, Save } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import vscDarkPlus from 'react-syntax-highlighter/dist/esm/styles/prism/vsc-dark-plus';

interface JsEditorModalProps {
  initialCode: string;
  variableName: string;
  onSave: (code: string) => void;
  onClose: () => void;
}

// Fix: Cast motion.div to any to prevent TypeScript errors with className
const MotionDiv = motion.div as any;

export const JsEditorModal: React.FC<JsEditorModalProps> = ({ initialCode, variableName, onSave, onClose }) => {
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isValid, setIsValid] = useState(false);
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    // Auto-validate on open
    validateCode(initialCode);
  }, []);

  const validateCode = (currentCode: string) => {
    setError(null);
    setWarnings([]);
    setIsValid(false);

    // 1. Syntax Check using Function constructor (catches parse errors)
    try {
      new Function(currentCode);
    } catch (e: any) {
      setError(e.message);
      return;
    }

    const warns = [];

    // 2. GTM Specific Checks
    if (!currentCode.includes('function') || !currentCode.includes('return')) {
      warns.push("GTM Custom JS variables typically require an anonymous function that returns a value. e.g. function() { return ... }");
    }

    // 3. ES6 Checks (GTM often prefers ES5/ECMAScript 2015, warnings just in case)
    if (currentCode.includes('const ') || currentCode.includes('let ')) {
      warns.push("Usage of 'const' or 'let' detected. Ensure target browsers support ES6, or use 'var' for maximum compatibility.");
    }
    if (currentCode.includes('=>')) {
      warns.push("Arrow functions detected. Legacy browsers may not support this.");
    }

    setWarnings(warns);
    setIsValid(true);
  };

  const handleSave = () => {
    if (isValid) {
      onSave(code);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-bauhaus-black/90 backdrop-blur-sm">
      <MotionDiv 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-bauhaus-bg w-full max-w-4xl h-[85vh] border-4 border-bauhaus-black shadow-[16px_16px_0px_0px_#f0c020] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-bauhaus-black text-white px-6 py-4 flex justify-between items-center shrink-0 border-b-4 border-bauhaus-black">
           <div className="flex items-center gap-3">
              <Terminal className="w-6 h-6 text-bauhaus-yellow" />
              <div>
                <h3 className="text-xl font-black uppercase tracking-wide">JS Playground</h3>
                <p className="text-[10px] font-mono opacity-70">Editing: {variableName}</p>
              </div>
           </div>
           <div className="flex gap-2">
             <button onClick={() => setMode('edit')} className={`px-3 py-1 text-xs font-bold uppercase border border-white ${mode === 'edit' ? 'bg-white text-bauhaus-black' : 'text-gray-400 hover:text-white'}`}>Editor</button>
             <button onClick={() => setMode('preview')} className={`px-3 py-1 text-xs font-bold uppercase border border-white ${mode === 'preview' ? 'bg-white text-bauhaus-black' : 'text-gray-400 hover:text-white'}`}>Preview</button>
             <button onClick={onClose} className="ml-4 hover:text-bauhaus-red transition-colors"><X className="w-6 h-6" /></button>
           </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-[#1e1e1e]">
            
            {/* Editor Area */}
            <div className="flex-1 relative flex flex-col border-r-4 border-bauhaus-black">
                {mode === 'edit' ? (
                   <textarea
                     value={code}
                     onChange={(e) => {
                       setCode(e.target.value);
                       validateCode(e.target.value);
                     }}
                     className="flex-1 w-full h-full bg-[#1e1e1e] text-gray-100 font-mono text-sm p-6 resize-none outline-none leading-relaxed"
                     spellCheck={false}
                     placeholder="function() { return 'value'; }"
                   />
                ) : (
                   <div className="flex-1 w-full h-full overflow-auto">
                      <SyntaxHighlighter
                        language="javascript"
                        style={vscDarkPlus}
                        customStyle={{ margin: 0, height: '100%', padding: '1.5rem' }}
                        showLineNumbers
                      >
                        {code}
                      </SyntaxHighlighter>
                   </div>
                )}
            </div>

            {/* Diagnostics Panel */}
            <div className="w-full md:w-80 bg-white border-l-4 border-bauhaus-black flex flex-col shrink-0">
                <div className="p-4 border-b-2 border-bauhaus-black bg-gray-100">
                    <h4 className="font-black uppercase text-sm flex items-center gap-2">
                        <Play className="w-4 h-4" /> Linter Status
                    </h4>
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    {error ? (
                        <div className="bg-red-50 border-l-4 border-bauhaus-red p-3 text-xs text-red-900">
                            <div className="flex items-center gap-2 font-bold mb-1 text-bauhaus-red">
                                <AlertTriangle className="w-4 h-4" /> Syntax Error
                            </div>
                            {error}
                        </div>
                    ) : (
                        <div className="bg-green-50 border-l-4 border-green-500 p-3 text-xs text-green-900">
                             <div className="flex items-center gap-2 font-bold mb-1 text-green-700">
                                <CheckCircle className="w-4 h-4" /> Syntax Valid
                            </div>
                            Code is structurally correct.
                        </div>
                    )}

                    {warnings.length > 0 && (
                        <div className="space-y-2">
                            <div className="text-xs font-bold uppercase text-bauhaus-yellow bg-bauhaus-black px-2 py-1 inline-block">Warnings</div>
                            {warnings.map((w, i) => (
                                <div key={i} className="bg-yellow-50 border border-yellow-200 p-2 text-[10px] text-yellow-800 font-medium leading-snug">
                                    • {w}
                                </div>
                            ))}
                        </div>
                    )}
                    
                    <div className="mt-8">
                       <div className="bg-blue-50 p-3 border border-blue-200 text-[10px] text-blue-800">
                          <Info className="w-3 h-3 inline mr-1" />
                          <strong>Tip:</strong> Use <code>try-catch</code> blocks in your code to prevent runtime errors from breaking other tags.
                       </div>
                    </div>
                </div>

                <div className="p-4 border-t-4 border-bauhaus-black bg-gray-50">
                    <button 
                        onClick={handleSave}
                        disabled={!!error}
                        className={`
                            w-full py-3 font-black uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-bauhaus-black transition-all
                            ${!!error 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                : 'bg-bauhaus-blue text-white shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]'}
                        `}
                    >
                        <Save className="w-4 h-4" />
                        Save Code
                    </button>
                </div>
            </div>
        </div>
      </MotionDiv>
    </div>
  );
};