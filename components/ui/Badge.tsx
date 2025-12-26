import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'error' | 'neutral' | 'info';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

const variants = {
  success: 'bg-green-100 text-green-800 border-green-800',
  warning: 'bg-bauhaus-yellow text-bauhaus-black border-bauhaus-black',
  error:   'bg-bauhaus-red text-white border-bauhaus-black',
  neutral: 'bg-gray-200 text-gray-600 border-gray-400',
  info:    'bg-bauhaus-blue text-white border-bauhaus-black',
};

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', children }) => {
  return (
    <span className={`
      inline-flex items-center justify-center px-3 py-1 
      text-[10px] font-black uppercase tracking-wider 
      border-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
      ${variants[variant]}
    `}>
      {children}
    </span>
  );
};