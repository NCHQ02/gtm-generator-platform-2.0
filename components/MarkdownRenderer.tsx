import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-invert prose-sm max-w-none break-words">
      <ReactMarkdown
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match;
            return isInline ? (
              <code className="bg-slate-800 rounded px-1 py-0.5 text-blue-300 font-mono text-xs" {...props}>
                {children}
              </code>
            ) : (
              <div className="relative group my-4">
                <div className="absolute top-0 right-0 bg-slate-700 text-xs px-2 py-1 rounded-bl-md text-slate-300 font-mono">
                  {match?.[1] || 'code'}
                </div>
                <pre className="bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-x-auto">
                  <code className={`${className} font-mono text-sm text-gray-200`} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            );
          },
          h1: ({ children }) => <h1 className="text-2xl font-bold text-white mb-4 border-b border-slate-700 pb-2">{children}</h1>,
          h2: ({ children }) => <h2 className="text-xl font-bold text-white mb-3 mt-6">{children}</h2>,
          h3: ({ children }) => <h3 className="text-lg font-semibold text-white mb-2 mt-4">{children}</h3>,
          p: ({ children }) => <p className="mb-4 leading-relaxed text-slate-300">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1 text-slate-300">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1 text-slate-300">{children}</ol>,
          li: ({ children }) => <li className="pl-1">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-gemini-blue pl-4 py-1 italic bg-slate-800/50 rounded-r-lg mb-4 text-slate-400">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline">
              {children}
            </a>
          ),
          table: ({ children }) => <div className="overflow-x-auto mb-4"><table className="min-w-full divide-y divide-slate-700 border border-slate-700">{children}</table></div>,
          th: ({ children }) => <th className="px-3 py-2 bg-slate-800 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 whitespace-nowrap text-sm text-slate-300 border-t border-slate-700">{children}</td>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
