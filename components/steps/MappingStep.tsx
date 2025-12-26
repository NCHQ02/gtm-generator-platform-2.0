import React, { useState, useEffect } from "react";
import { ArrowRight, AlertCircle, CheckCircle, Sparkles } from "lucide-react";
import { REQUIRED_TRACKING_COLUMNS } from "../../lib/validators";

interface MappingStepProps {
  fileHeaders: string[];
  suggestedMapping?: Record<string, string>;
  onConfirm: (mapping: Record<string, string>) => void;
  onCancel: () => void;
}

export const MappingStep: React.FC<MappingStepProps> = ({
  fileHeaders,
  suggestedMapping = {},
  onConfirm,
  onCancel,
}) => {
  const [mapping, setMapping] = useState<Record<string, string>>({});

  useEffect(() => {
    const initialMapping: Record<string, string> = {};
    REQUIRED_TRACKING_COLUMNS.forEach((reqCol) => {
      // 1. Try AI Suggestion first
      if (suggestedMapping[reqCol] && fileHeaders.includes(suggestedMapping[reqCol])) {
          initialMapping[reqCol] = suggestedMapping[reqCol];
      } 
      // 2. Fallback to direct string matching
      else {
          const match = fileHeaders.find(
            (h) => h.toLowerCase() === reqCol.toLowerCase()
          );
          if (match) initialMapping[reqCol] = match;
      }
    });
    setMapping(initialMapping);
  }, [fileHeaders, suggestedMapping]);

  const handleSelectChange = (systemCol: string, fileCol: string) => {
    setMapping((prev) => ({ ...prev, [systemCol]: fileCol }));
  };

  const isComplete = REQUIRED_TRACKING_COLUMNS.every((col) => !!mapping[col]);

  return (
    <div className="w-full h-full bg-bauhaus-bg overflow-y-auto">
      <div className="max-w-4xl mx-auto pt-12 px-6 pb-20">
        <div className="mb-10 text-center">
          <div className="inline-block bg-bauhaus-black text-white px-3 py-1 text-xs font-bold uppercase tracking-widest mb-4">
             Step 02
          </div>
          <h2 className="text-5xl font-black uppercase tracking-tighter text-bauhaus-black mb-4">
            Column Mapping
          </h2>
          <p className="text-lg font-bold text-gray-600 max-w-lg mx-auto">
            Review the AI-suggested mappings below.
          </p>
        </div>

        <div className="bg-white border-4 border-bauhaus-black shadow-hard-lg">
          {/* Table Header */}
          <div className="bg-bauhaus-black text-white px-6 py-4 grid grid-cols-2 gap-8 font-black text-sm uppercase tracking-widest border-b-4 border-bauhaus-black">
            <div>Required Field</div>
            <div>Source Column</div>
          </div>

          <div className="divide-y-2 divide-bauhaus-black">
            {REQUIRED_TRACKING_COLUMNS.map((reqCol) => {
               const isMapped = !!mapping[reqCol];
               const isAiMatch = suggestedMapping[reqCol] === mapping[reqCol] && isMapped;

               return (
                <div
                  key={reqCol}
                  className={`
                    px-6 py-4 grid grid-cols-2 gap-8 items-center transition-colors
                    ${isMapped ? 'bg-white' : 'bg-red-50'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1 rounded-full border-2 border-bauhaus-black ${isMapped ? 'bg-green-400' : 'bg-red-400'}`}>
                      {isMapped ? (
                        <CheckCircle className="w-4 h-4 text-bauhaus-black" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div>
                        <span className="font-bold uppercase text-sm text-bauhaus-black tracking-wide block">
                        {reqCol}
                        </span>
                        {isAiMatch && (
                            <span className="text-[10px] text-bauhaus-blue font-bold uppercase flex items-center gap-1">
                                <Sparkles className="w-2 h-2" /> AI Match
                            </span>
                        )}
                    </div>
                  </div>

                  <div className="relative">
                    <select
                      className={`
                        w-full p-3 font-mono text-sm border-2 outline-none appearance-none cursor-pointer font-bold transition-shadow
                        ${mapping[reqCol] 
                          ? "border-bauhaus-black bg-white text-bauhaus-black shadow-hard-sm" 
                          : "border-red-500 bg-white text-red-500 shadow-none hover:border-red-700"}
                      `}
                      value={mapping[reqCol] || ""}
                      onChange={(e) => handleSelectChange(reqCol, e.target.value)}
                    >
                      <option value="">-- UNMAPPED --</option>
                      {fileHeaders.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                       <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-bauhaus-black"></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex justify-end gap-6">
          <button
            onClick={onCancel}
            className="px-8 py-3 text-sm font-bold uppercase tracking-wider text-bauhaus-black border-2 border-bauhaus-black hover:bg-gray-200 transition-colors bg-white shadow-hard-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(mapping)}
            disabled={!isComplete}
            className={`
              px-8 py-3 text-sm font-black uppercase tracking-wider border-2 border-bauhaus-black flex items-center gap-3 transition-all
              ${
                isComplete
                  ? "bg-bauhaus-blue text-white shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
              }
            `}
          >
            Confirm Mapping
            <ArrowRight className="w-5 h-5" strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
};