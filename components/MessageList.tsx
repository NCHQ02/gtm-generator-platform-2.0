import React, { useEffect, useRef } from 'react';
import { Message, MessageRole } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import { Bot, User, Sparkles } from 'lucide-react';
import FilePreview from './FilePreview';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

const MessageList: React.FC<MessageListProps> = ({ messages, isLoading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60">
        <Sparkles size={64} className="mb-4 text-gemini-purple animate-pulse-slow" />
        <h2 className="text-2xl font-semibold mb-2 text-white">Gemini Workspace</h2>
        <p>Import your files and start chatting.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-4 ${msg.role === MessageRole.USER ? 'flex-row-reverse' : 'flex-row'}`}
        >
          {/* Avatar */}
          <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
            msg.role === MessageRole.USER ? 'bg-slate-700' : 'bg-gradient-to-br from-gemini-blue to-gemini-purple'
          }`}>
            {msg.role === MessageRole.USER ? <User size={20} className="text-white" /> : <Bot size={20} className="text-white" />}
          </div>

          {/* Content Bubble */}
          <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${msg.role === MessageRole.USER ? 'items-end' : 'items-start'}`}>
            
            {/* Metadata Name/Time */}
            <div className={`text-xs text-slate-500 mb-1 ${msg.role === MessageRole.USER ? 'text-right' : 'text-left'}`}>
              {msg.role === MessageRole.USER ? 'You' : 'Gemini'} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>

            {/* Attachments if any */}
            {msg.attachments && msg.attachments.length > 0 && (
              <div className="mb-3 flex flex-wrap justify-end">
                {msg.attachments.map((att, idx) => (
                  <FilePreview key={idx} attachment={att} />
                ))}
              </div>
            )}

            {/* Text Content */}
            <div className={`rounded-2xl px-5 py-4 shadow-sm ${
              msg.role === MessageRole.USER 
                ? 'bg-slate-800 text-slate-100 rounded-tr-none' 
                : 'bg-slate-900/50 border border-slate-700/50 text-slate-200 rounded-tl-none backdrop-blur-sm'
            }`}>
               {msg.role === MessageRole.MODEL ? (
                 <MarkdownRenderer content={msg.content} />
               ) : (
                 <div className="whitespace-pre-wrap">{msg.content}</div>
               )}
            </div>
          </div>
        </div>
      ))}
      
      {isLoading && (
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-gemini-blue to-gemini-purple">
            <Bot size={20} className="text-white" />
          </div>
          <div className="flex items-center space-x-2 h-10 bg-slate-900/50 border border-slate-700/50 rounded-2xl rounded-tl-none px-4">
             <div className="w-2 h-2 bg-gemini-blue rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
             <div className="w-2 h-2 bg-gemini-purple rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
             <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
