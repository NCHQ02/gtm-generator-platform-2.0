
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Tag, Zap, Database, ChevronRight, ChevronDown, AlertCircle, Layers, ArrowRight, LayoutTemplate, Network } from 'lucide-react';
import { GtmTag, GtmTrigger, GtmExport } from '../../lib/types';
import { motion, AnimatePresence } from 'framer-motion';

const MotionDiv = motion.div as any;

interface ContainerTreeProps {
  container: GtmExport;
}

// --- 1. LIST VIEW COMPONENTS (Original) ---

interface TreeNodeProps {
  label: string;
  subLabel?: string;
  icon: any;
  children?: React.ReactNode;
  type: 'tag' | 'trigger';
  isDefaultOpen?: boolean;
}

const TreeNode: React.FC<TreeNodeProps> = ({ label, subLabel, icon: Icon, children, type, isDefaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(isDefaultOpen);
  const hasChildren = React.Children.count(children) > 0;

  return (
    <div className="group relative">
      <div className="absolute left-[19px] top-8 bottom-0 w-0.5 bg-gray-200 group-last:hidden" />
      <div 
        className={`
            flex items-center gap-3 p-3 mb-2 border-2 border-transparent transition-all rounded select-none
            ${type === 'tag' ? 'bg-white border-bauhaus-black shadow-sm hover:shadow-hard-sm cursor-pointer' : 'ml-8 bg-gray-50 border-gray-200'}
        `}
        onClick={() => type === 'tag' && setIsOpen(!isOpen)}
      >
        <div className="text-bauhaus-black shrink-0">
          {hasChildren && type === 'tag' ? (
             isOpen ? <ChevronDown size={16} strokeWidth={3} /> : <ChevronRight size={16} strokeWidth={3} />
          ) : (
             type === 'tag' ? <div className="w-4" /> : <ArrowRight size={14} className="text-gray-400" />
          )}
        </div>
        <div className={`
            w-8 h-8 flex items-center justify-center border-2 border-bauhaus-black shrink-0
            ${type === 'tag' ? 'bg-bauhaus-blue text-white' : 'bg-bauhaus-yellow text-bauhaus-black'}
        `}>
           <Icon size={16} strokeWidth={2.5} />
        </div>
        <div className="flex-1 min-w-0">
            <div className={`font-bold text-sm truncate ${type === 'tag' ? 'text-bauhaus-black uppercase tracking-wide' : 'text-gray-700 font-mono'}`} title={label}>
                {label}
            </div>
            {subLabel && (
                <div className="text-[10px] text-gray-500 font-mono truncate bg-gray-100 inline-block px-1 mt-0.5" title={subLabel}>
                    {subLabel}
                </div>
            )}
        </div>
      </div>
      <AnimatePresence>
        {isOpen && hasChildren && (
            <MotionDiv 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
            >
                {children}
            </MotionDiv>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- 2. FLOW CHART COMPONENTS (New) ---

const FlowVisualizer: React.FC<{ tags: GtmTag[]; triggers: GtmTrigger[] }> = ({ tags, triggers }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRefs = useRef<Map<string, HTMLDivElement>>(new Map());
    const tagRefs = useRef<Map<string, HTMLDivElement>>(new Map());
    const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; id: string; triggerId: string; tagId: string }[]>([]);
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    // Calculate line coordinates
    const calculateLayout = () => {
        if (!containerRef.current) return;
        const containerRect = containerRef.current.getBoundingClientRect();
        const newLines: any[] = [];

        tags.forEach(tag => {
            const tagEl = tagRefs.current.get(tag.tagId);
            if (!tagEl) return;
            const tagRect = tagEl.getBoundingClientRect();

            tag.firingTriggerId.forEach(triggerId => {
                const triggerEl = triggerRefs.current.get(triggerId);
                if (!triggerEl) return;
                const triggerRect = triggerEl.getBoundingClientRect();

                // Coordinates relative to the container
                newLines.push({
                    id: `${triggerId}-${tag.tagId}`, // Unique ID for interaction
                    triggerId: triggerId,
                    tagId: tag.tagId,
                    x1: (triggerRect.right - containerRect.left), 
                    y1: (triggerRect.top + triggerRect.height / 2) - containerRect.top,
                    x2: (tagRect.left - containerRect.left),
                    y2: (tagRect.top + tagRect.height / 2) - containerRect.top
                });
            });
        });
        setLines(newLines);
    };

    useLayoutEffect(() => {
        calculateLayout();
        window.addEventListener('resize', calculateLayout);
        // Delay slightly to ensure DOM is fully painted
        const t = setTimeout(calculateLayout, 100);
        return () => {
            window.removeEventListener('resize', calculateLayout);
            clearTimeout(t);
        }
    }, [tags, triggers]);

    // Helper to get trigger name
    const getTriggerName = (id: string) => triggers.find(t => t.triggerId === id)?.name || "Unknown";

    return (
        <div className="relative min-h-[600px] bg-gray-50 border-2 border-bauhaus-black overflow-hidden shadow-inner p-8" ref={containerRef}>
            
            {/* SVG Layer */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                <defs>
                     <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#121212" />
                    </marker>
                    <marker id="arrowhead-active" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#1040C0" />
                    </marker>
                </defs>
                {lines.map((line, i) => {
                    const isRelated = hoveredId && (line.triggerId === hoveredId || line.tagId === hoveredId);
                    const strokeColor = isRelated ? "#1040C0" : "#d1d5db"; // Blue or Gray
                    const strokeWidth = isRelated ? 3 : 2;
                    const opacity = hoveredId && !isRelated ? 0.2 : 1;
                    const zIndex = isRelated ? 20 : 1;

                    // Cubic Bezier Curve for smooth flow
                    const path = `M ${line.x1} ${line.y1} C ${line.x1 + 50} ${line.y1}, ${line.x2 - 50} ${line.y2}, ${line.x2} ${line.y2}`;

                    return (
                        <path 
                            key={i}
                            d={path}
                            stroke={strokeColor}
                            strokeWidth={strokeWidth}
                            fill="none"
                            markerEnd={isRelated ? "url(#arrowhead-active)" : "url(#arrowhead)"}
                            style={{ opacity, transition: 'all 0.3s ease' }}
                        />
                    );
                })}
            </svg>

            <div className="grid grid-cols-2 gap-24 relative z-20">
                {/* COLUMN 1: TRIGGERS */}
                <div className="space-y-6">
                    <div className="bg-bauhaus-black text-white px-3 py-1 text-xs font-bold uppercase inline-block mb-4 shadow-hard-sm">
                        Step 1: Triggers (Event)
                    </div>
                    {triggers.map(trigger => (
                        <div 
                            key={trigger.triggerId}
                            ref={el => { if (el) triggerRefs.current.set(trigger.triggerId, el) }}
                            onMouseEnter={() => setHoveredId(trigger.triggerId)}
                            onMouseLeave={() => setHoveredId(null)}
                            className={`
                                p-4 border-2 transition-all cursor-default bg-white flex items-center gap-3 relative
                                ${hoveredId === trigger.triggerId ? 'border-bauhaus-blue shadow-hard bg-blue-50 scale-105' : 'border-bauhaus-black shadow-sm'}
                                ${hoveredId && hoveredId !== trigger.triggerId ? 'opacity-40' : 'opacity-100'}
                            `}
                        >
                            <div className="w-8 h-8 rounded-full bg-bauhaus-yellow border-2 border-bauhaus-black flex items-center justify-center shrink-0 shadow-sm">
                                <Zap size={16} className="text-bauhaus-black" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="font-bold text-sm text-bauhaus-black truncate" title={trigger.name}>{trigger.name}</div>
                                <div className="text-[10px] font-mono text-gray-500 uppercase truncate">{trigger.type}</div>
                            </div>
                            {/* Connection Dot */}
                            <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-bauhaus-black rounded-full" />
                        </div>
                    ))}
                </div>

                {/* COLUMN 2: TAGS */}
                <div className="space-y-6 mt-12">
                     <div className="bg-bauhaus-black text-white px-3 py-1 text-xs font-bold uppercase inline-block mb-4 shadow-hard-sm">
                        Step 2: Tags (Action)
                    </div>
                    {tags.map(tag => (
                        <div 
                            key={tag.tagId}
                            ref={el => { if (el) tagRefs.current.set(tag.tagId, el) }}
                            onMouseEnter={() => setHoveredId(tag.tagId)}
                            onMouseLeave={() => setHoveredId(null)}
                            className={`
                                p-4 border-2 transition-all cursor-default bg-white flex items-center gap-3 relative
                                ${hoveredId === tag.tagId ? 'border-bauhaus-blue shadow-hard bg-blue-50 scale-105' : 'border-bauhaus-black shadow-sm'}
                                ${hoveredId && hoveredId !== tag.tagId ? 'opacity-40' : 'opacity-100'}
                            `}
                        >
                            {/* Connection Dot */}
                            <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-bauhaus-black rounded-full" />
                            
                            <div className="w-8 h-8 bg-bauhaus-blue border-2 border-bauhaus-black flex items-center justify-center shrink-0 shadow-sm text-white">
                                <Tag size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="font-bold text-sm text-bauhaus-black uppercase tracking-tight truncate" title={tag.name}>{tag.name}</div>
                                <div className="text-[10px] font-mono text-gray-500 truncate" title={tag.firingTriggerId.map(id => getTriggerName(id)).join(', ')}>
                                    Fires on: {tag.firingTriggerId.map(id => getTriggerName(id)).join(', ')}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// --- 3. MAIN CONTAINER TREE ---

export const ContainerTree: React.FC<ContainerTreeProps> = ({ container }) => {
  const { tag, trigger, variable } = container.containerVersion;
  const [viewMode, setViewMode] = useState<'list' | 'flow'>('flow'); // Default to Flow for "Wow" factor

  // Helpers (Keep existing logic)
  const getTriggersForTag = (tagItem: GtmTag) => {
    if (!tagItem.firingTriggerId) return [];
    return tagItem.firingTriggerId.map(id => 
      trigger.find(t => t.triggerId === id)
    ).filter((t): t is GtmTrigger => !!t);
  };

  const getEventName = (t: GtmTrigger) => {
      if (t.type === 'PAGEVIEW') return 'Page View';
      if (t.type === 'CUSTOM_EVENT') {
          const filter = t.customEventFilter?.[0];
          const param = filter?.parameter?.find(p => p.key === 'arg1');
          return param?.value || 'Custom Event';
      }
      return t.type;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 pb-20">
      
      {/* HEADER & TOGGLE */}
      <div className="flex items-end justify-between mb-8 pb-4 border-b-4 border-bauhaus-black">
         <div className="flex items-center gap-4">
            <div className="bg-bauhaus-black text-white p-3 shadow-hard-sm">
                <Layers className="w-8 h-8" />
            </div>
            <div>
                <h3 className="text-3xl font-black uppercase tracking-tighter text-bauhaus-black">
                    Container Visualizer
                </h3>
                <p className="text-gray-500 font-medium text-sm mt-1">
                    Review your implementation logic before deployment.
                </p>
            </div>
         </div>

         {/* View Toggle */}
         <div className="flex bg-gray-100 p-1 border-2 border-bauhaus-black">
             <button 
                onClick={() => setViewMode('flow')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase transition-all ${viewMode === 'flow' ? 'bg-bauhaus-black text-bauhaus-yellow shadow-sm' : 'text-gray-500 hover:text-black'}`}
             >
                <Network size={14} /> Flow Chart
             </button>
             <button 
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase transition-all ${viewMode === 'list' ? 'bg-bauhaus-black text-bauhaus-yellow shadow-sm' : 'text-gray-500 hover:text-black'}`}
             >
                <LayoutTemplate size={14} /> Tree List
             </button>
         </div>
      </div>

      {/* CONTENT AREA */}
      <div className="min-h-[500px]">
        {viewMode === 'flow' ? (
            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {tag.length > 0 ? (
                    <FlowVisualizer tags={tag} triggers={trigger} />
                ) : (
                     <div className="text-center p-12 border-4 border-dashed border-gray-300 text-gray-400 font-bold uppercase rounded-lg">
                        No Tags Generated Yet
                    </div>
                )}
            </MotionDiv>
        ) : (
            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                {tag.map((tagItem, idx) => {
                    const linkedTriggers = getTriggersForTag(tagItem);
                    return (
                    <TreeNode 
                        key={idx} 
                        label={tagItem.name} 
                        subLabel={tagItem.type}
                        icon={Tag}
                        type="tag"
                    >
                        {linkedTriggers.map((triggerItem, tIdx) => (
                        <TreeNode 
                            key={tIdx}
                            label={triggerItem.name}
                            subLabel={`Event: ${getEventName(triggerItem)}`}
                            icon={Zap}
                            type="trigger"
                        />
                        ))}
                        
                        {linkedTriggers.length === 0 && (
                        <div className="ml-12 p-2 border-2 border-dashed border-bauhaus-red bg-red-50 text-bauhaus-red text-xs font-bold flex items-center gap-2">
                            <AlertCircle size={14} /> 
                            <span>Orphaned Tag: No Firing Trigger attached.</span>
                        </div>
                        )}
                    </TreeNode>
                    );
                })}
                {tag.length === 0 && (
                    <div className="text-center p-8 border-2 border-dashed border-gray-300 text-gray-400 font-bold uppercase">
                        No Tags Generated
                    </div>
                )}
            </MotionDiv>
        )}
      </div>

      {/* VARIABLES SECTION (Always visible) */}
      <div className="border-t-4 border-bauhaus-black pt-8 mt-12">
        <h4 className="text-xl font-black uppercase mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-bauhaus-red" />
            Active Variables ({variable.length})
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {variable.map((v, idx) => (
            <div key={idx} className="flex items-center gap-3 bg-white border-2 border-bauhaus-black p-2 shadow-sm hover:shadow-hard-sm transition-shadow">
              <div className="w-6 h-6 bg-bauhaus-red text-white flex items-center justify-center text-xs font-mono font-bold border border-bauhaus-black">
                {'{ }'}
              </div>
              <div className="min-w-0">
                  <div className="font-bold text-xs uppercase text-bauhaus-black truncate" title={v.name}>
                    {v.name}
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono truncate">
                    Type: {v.type === 'c' ? 'Constant' : v.type === 'v' ? 'DataLayer' : v.type}
                  </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
