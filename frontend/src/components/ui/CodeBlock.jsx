import React from 'react';
import { cn } from '../../utils/format.js';
import { Copy, CheckCircle2 } from 'lucide-react';

const CodeBlock = ({ code, language = 'javascript', title, highlights = [], className, isDiff = false }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.trim().split('\n');

  return (
    <div className={cn("glass rounded-xl overflow-hidden flex flex-col font-mono text-sm border border-white/10", className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-black/40 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          {title && <span className="text-gray-400 text-xs tracking-wider">{title}</span>}
        </div>
        <button 
          onClick={handleCopy}
          className="text-gray-400 hover:text-white transition-colors p-1"
          aria-label="Copy code"
        >
          {copied ? <CheckCircle2 size={14} className="text-green-400" /> : <Copy size={14} />}
        </button>
      </div>
      
      {/* Code Body */}
      <div className="p-4 overflow-x-auto bg-[#0d1117]/80 custom-scrollbar">
        <pre className="text-gray-300">
          <code>
            {lines.map((line, index) => {
              const isHighlighted = highlights.includes(index + 1);
              return (
                <div 
                  key={index} 
                  className={cn(
                    "table-row whitespace-pre", 
                    isHighlighted && !isDiff ? 'bg-primary-500/20 block w-full border-l-2 border-primary-500 pl-2 -ml-2' : '',
                    isDiff && line.startsWith('+') ? 'bg-green-500/20 text-green-300 block w-full border-l-2 border-green-500 pl-2 -ml-2' : '',
                    isDiff && line.startsWith('-') ? 'bg-red-500/20 text-red-300 block w-full border-l-2 border-red-500 pl-2 -ml-2' : ''
                  )}
                >
                  <span className="table-cell text-right pr-4 text-gray-600 select-none border-r border-white/5 w-8">
                    {index + 1}
                  </span>
                  <span className={cn("table-cell pl-4", isDiff && (line.startsWith('+') || line.startsWith('-')) ? 'font-medium' : '')}>
                    {line}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
