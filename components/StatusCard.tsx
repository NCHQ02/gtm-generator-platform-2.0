import React from 'react';

interface StatusCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  active?: boolean;
}

export const StatusCard: React.FC<StatusCardProps> = ({ title, description, icon, active = false }) => {
  return (
    <div className={`p-6 rounded-xl border transition-all duration-300 ${
      active 
        ? 'bg-white border-blue-200 shadow-lg shadow-blue-500/10' 
        : 'bg-white border-gray-100 shadow-sm hover:shadow-md'
    }`}>
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-lg ${active ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-500'}`}>
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
    </div>
  );
};