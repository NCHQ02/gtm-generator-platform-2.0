
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, Code, Play } from "lucide-react";

// Cast motion.div to any to fix TS errors
const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

interface HomeViewProps {
  onStart: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onStart }) => {
  return (
    <div className="h-full overflow-y-auto bg-bauhaus-bg p-8 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* HERO SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          {/* Left: Text Content */}
          <MotionDiv
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-block bg-bauhaus-yellow border-2 border-bauhaus-black px-4 py-1 font-bold uppercase tracking-widest text-sm mb-6 shadow-hard-sm">
              The Ultimate GTM Tool
            </div>
            <h1 className="text-6xl md:text-7xl font-black uppercase leading-[0.9] tracking-tighter text-bauhaus-black mb-6">
              Build Tags.
              <br />
              <span className="text-bauhaus-blue">Not</span> Headaches.
            </h1>
            <p className="text-xl font-medium text-gray-600 mb-8 max-w-lg border-l-4 border-bauhaus-red pl-6 py-1">
              Transform your Excel tracking plans into deployment-ready Google
              Tag Manager JSON files in seconds. No coding required.
            </p>

            <button
              onClick={onStart}
              className="group relative bg-bauhaus-black text-white px-8 py-4 text-lg font-black uppercase tracking-wider overflow-hidden border-2 border-bauhaus-black shadow-hard hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all"
            >
              <div className="absolute inset-0 w-full h-full bg-bauhaus-blue translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 ease-in-out z-0"></div>
              <div className="relative z-10 flex items-center gap-3">
                <span>Start New Project</span>
                <ArrowRight
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  strokeWidth={3}
                />
              </div>
            </button>
          </MotionDiv>

          {/* Right: Abstract Bauhaus Art / Interactive Area */}
          <MotionDiv
            className="relative h-[400px] w-full bg-white border-4 border-bauhaus-black shadow-hard-lg overflow-hidden flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* Decorative Grid Background */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(#121212 2px, transparent 2px)",
                backgroundSize: "20px 20px",
              }}
            ></div>

            {/* Animated Shapes */}
            <MotionDiv
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-bauhaus-yellow border-4 border-bauhaus-black rounded-full z-10"
            />
            <MotionDiv
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-10 left-10 w-32 h-32 bg-bauhaus-blue border-4 border-bauhaus-black z-20"
            />
            <MotionDiv
              animate={{ rotate: [0, 45, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-bauhaus-red border-4 border-bauhaus-black rotate-45 z-0"
            />

            {/* Floating Badge */}
            <MotionDiv
              className="absolute z-30 bg-white border-2 border-bauhaus-black px-4 py-2 font-mono text-xs font-bold shadow-hard-sm"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              {`{ "event": "purchase" }`}
            </MotionDiv>
          </MotionDiv>
        </div>

        {/* FEATURES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={FileSpreadsheet}
            title="Import Excel"
            desc="Drag & drop your tracking plan. We support .xlsx and .csv formats automatically."
            color="bg-bauhaus-blue"
          />
          <FeatureCard
            icon={Zap}
            title="Instant Generate"
            desc="Parse headers, map columns, and generate valid GTM JSON structure instantly."
            color="bg-bauhaus-yellow"
            textColor="text-bauhaus-black"
          />
          <FeatureCard
            icon={Code}
            title="Clean JSON"
            desc="Outputs standardized, import-ready JSON files compatible with GTM Admin."
            color="bg-bauhaus-red"
          />
        </div>

        {/* FOOTER MESSAGE */}
        <div className="mt-20 text-center border-t-4 border-bauhaus-black pt-10 opacity-60">
          <p className="font-mono text-sm">Designed for Speed & Precision.</p>
        </div>
      </div>
    </div>
  );
};

const FileSpreadsheet = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M8 13h2" />
    <path d="M8 17h2" />
    <path d="M14 13h2" />
    <path d="M14 17h2" />
  </svg>
);

const FeatureCard = ({
  icon: Icon,
  title,
  desc,
  color,
  textColor = "text-white",
}: any) => (
  <MotionDiv
    whileHover={{ y: -5 }}
    className="bg-white border-4 border-bauhaus-black p-8 shadow-hard hover:shadow-hard-lg transition-all"
  >
    <div
      className={`w-12 h-12 ${color} ${textColor} border-2 border-bauhaus-black flex items-center justify-center mb-6 shadow-hard-sm`}
    >
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-2xl font-black uppercase mb-3">{title}</h3>
    <p className="text-gray-600 font-medium leading-relaxed">{desc}</p>
  </MotionDiv>
);
