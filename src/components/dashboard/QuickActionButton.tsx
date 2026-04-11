'use client';

import { useState } from 'react';

interface QuickActionData {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  action: string;
}

export const QuickActionButton: React.FC<QuickActionData> = ({ title, description, icon, iconBg, iconColor, action }) => {
  const handleQuickAction = (action: string) => {
    switch(action) {
      case 'new-booking':
        window.location.href = '/reservation';
        break;
      case 'manage-packages':
        window.location.href = '/dashboard';
        break;
      case 'view-users':
        window.location.href = '/dashboard';
        break;
      case 'view-reports':
        alert('قسم التقارير قيد التطوير');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  return (
    <button 
      onClick={() => handleQuickAction(action)}
      className="relative group w-full"
    >
      <div className={`absolute inset-0 ${iconBg} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
      <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 hover:shadow-2xl transition-all duration-500">
        <div className={`w-12 h-12 ${iconBg} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <div className={iconColor}>{icon}</div>
        </div>
        <p className="font-medium text-white">{title}</p>
        <p className="text-sm text-white/70">{description}</p>
      </div>
    </button>
  );
};

export default QuickActionButton;
