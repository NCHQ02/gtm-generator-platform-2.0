import React from 'react';
import { Attachment } from '../types';
import { X, FileAudio, FileVideo, FileText, Image as ImageIcon } from 'lucide-react';

interface FilePreviewProps {
  attachment: Attachment;
  onRemove?: () => void;
}

const FilePreview: React.FC<FilePreviewProps> = ({ attachment, onRemove }) => {
  const isImage = attachment.mimeType.startsWith('image/');
  const isVideo = attachment.mimeType.startsWith('video/');
  const isAudio = attachment.mimeType.startsWith('audio/');

  return (
    <div className="relative group inline-block mr-2 mb-2 animate-fade-in">
      <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-700 bg-slate-800 flex flex-col items-center justify-center shadow-sm hover:border-gemini-blue transition-colors">
        {isImage ? (
          <img
            src={attachment.previewUrl}
            alt="Preview"
            className="w-full h-full object-cover"
          />
        ) : isVideo ? (
          <>
            <FileVideo className="w-8 h-8 text-blue-400 mb-1" />
            <span className="text-[10px] text-slate-400 px-1 truncate w-full text-center">{attachment.file.name}</span>
          </>
        ) : isAudio ? (
          <>
            <FileAudio className="w-8 h-8 text-purple-400 mb-1" />
             <span className="text-[10px] text-slate-400 px-1 truncate w-full text-center">{attachment.file.name}</span>
          </>
        ) : (
          <>
            <FileText className="w-8 h-8 text-slate-400 mb-1" />
             <span className="text-[10px] text-slate-400 px-1 truncate w-full text-center">{attachment.file.name}</span>
          </>
        )}

        {/* Overlay on hover for non-images or just always clean look */}
      </div>
      
      {onRemove && (
        <button
          onClick={onRemove}
          className="absolute -top-2 -right-2 bg-slate-700 hover:bg-red-500 text-white rounded-full p-1 shadow-md border border-slate-600 transition-colors opacity-0 group-hover:opacity-100"
          type="button"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
};

export default FilePreview;
