
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, MessageSquare, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../lib/store';
import { chatWithData } from '../../services/ai';
import { useToast } from '../../lib/toast';

const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

export const AiAssistant: React.FC = () => {
    const { project } = useAppStore();
    const { addToast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([
        { role: 'model', text: 'Hello! I am your GTM Copilot. Ask me anything about your tracking plan, regex, or custom JS.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || !project.apiKey) return;
        
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setIsLoading(true);

        try {
            const dataRows = project.currentData?.trackingPlan || [];
            const response = await chatWithData(messages, dataRows, userMsg);
            setMessages(prev => [...prev, { role: 'model', text: response }]);
        } catch (error) {
            addToast({ type: 'error', title: 'AI Error', message: 'Failed to get response.' });
            setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please check your API Key.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!project.apiKey) return null; // Hide if no AI

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
            
            <AnimatePresence>
                {isOpen && (
                    <MotionDiv
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="bg-white border-4 border-bauhaus-black shadow-hard-lg w-80 md:w-96 h-[500px] flex flex-col pointer-events-auto mb-4"
                    >
                        {/* Header */}
                        <div className="bg-bauhaus-black text-white p-3 flex justify-between items-center shrink-0">
                            <div className="flex items-center gap-2 font-black uppercase text-sm">
                                <Sparkles className="w-4 h-4 text-bauhaus-yellow" />
                                GTM Copilot
                            </div>
                            <button onClick={() => setIsOpen(false)} className="hover:text-bauhaus-red">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div 
                                        className={`
                                            max-w-[85%] p-3 text-sm font-medium border-2 break-words
                                            ${m.role === 'user' 
                                                ? 'bg-bauhaus-black text-white border-bauhaus-black rounded-tl-lg rounded-bl-lg rounded-br-none' 
                                                : 'bg-white text-bauhaus-black border-bauhaus-black rounded-tr-lg rounded-br-lg rounded-bl-none shadow-sm'}
                                        `}
                                    >
                                        {m.text}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white border-2 border-bauhaus-black p-3 rounded-tr-lg rounded-br-lg rounded-bl-none shadow-sm flex items-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin text-bauhaus-blue" />
                                        <span className="text-xs font-bold text-gray-400">Thinking...</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <div className="p-3 bg-white border-t-4 border-bauhaus-black flex gap-2 shrink-0">
                            <input 
                                className="flex-1 border-2 border-bauhaus-black px-2 py-1 text-sm font-medium focus:outline-none focus:bg-yellow-50"
                                placeholder="Ask about your data..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button 
                                onClick={handleSend}
                                disabled={isLoading || !input}
                                className="bg-bauhaus-blue text-white p-2 border-2 border-bauhaus-black hover:bg-blue-700 disabled:opacity-50"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </MotionDiv>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <MotionButton
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="bg-bauhaus-yellow text-bauhaus-black p-4 border-4 border-bauhaus-black shadow-hard rounded-full pointer-events-auto flex items-center justify-center group"
            >
                {isOpen ? <X className="w-6 h-6" strokeWidth={3} /> : <MessageSquare className="w-6 h-6" strokeWidth={3} />}
                {!isOpen && (
                    <span className="absolute right-full mr-4 bg-bauhaus-black text-white px-3 py-1 text-xs font-bold uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity border-2 border-bauhaus-yellow">
                        Ask AI
                    </span>
                )}
            </MotionButton>

        </div>
    );
};
