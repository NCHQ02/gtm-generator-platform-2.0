import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CheckCircle,
  AlertTriangle,
  Info,
  AlertOctagon,
} from "lucide-react";
import { useToast, ToastMessage } from "../../lib/toast";

const MotionDiv = motion.div as any;

const variants = {
  success: {
    icon: CheckCircle,
    color: "bg-green-400",
    borderColor: "border-green-800",
    textColor: "text-bauhaus-black",
  },
  error: {
    icon: AlertOctagon,
    color: "bg-bauhaus-red",
    borderColor: "border-bauhaus-black",
    textColor: "text-white",
  },
  warning: {
    icon: AlertTriangle,
    color: "bg-bauhaus-yellow",
    borderColor: "border-bauhaus-black",
    textColor: "text-bauhaus-black",
  },
  info: {
    icon: Info,
    color: "bg-bauhaus-blue",
    borderColor: "border-bauhaus-black",
    textColor: "text-white",
  },
};

const ToastItem: React.FC<{
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  const { icon: Icon, color, borderColor, textColor } = variants[toast.type];

  useEffect(() => {
    const duration = toast.duration || 2000;
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <MotionDiv
      layout
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      className={`
        relative w-full max-w-sm pointer-events-auto
        bg-white border-4 border-bauhaus-black shadow-hard
        flex flex-col overflow-hidden mb-4
      `}
    >
      {/* Header Bar */}
      <div
        className={`px-4 py-2 flex items-center justify-between border-b-4 border-bauhaus-black ${color} ${textColor}`}
      >
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5" strokeWidth={3} />
          <span className="font-black uppercase tracking-wider text-sm">
            {toast.type}
          </span>
        </div>
        <button
          onClick={() => onDismiss(toast.id)}
          className="hover:opacity-60 transition-opacity"
        >
          <X className="w-5 h-5" strokeWidth={3} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 bg-white">
        <h4 className="font-bold text-bauhaus-black text-lg leading-tight mb-1">
          {toast.title}
        </h4>
        {toast.message && (
          <p className="text-sm text-gray-600 font-medium leading-relaxed">
            {toast.message}
          </p>
        )}
      </div>
    </MotionDiv>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="fixed bottom-0 right-0 p-6 z-[100] flex flex-col items-end pointer-events-none gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};
