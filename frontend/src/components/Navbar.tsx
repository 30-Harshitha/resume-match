import React from 'react';
import { Shield, EyeOff, UserCheck } from 'lucide-react';

interface NavbarProps {
  title: string;
  subtitle?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title, subtitle }) => {
  return (
    <header className="bg-white border-b-2 border-[#EFE9DD] px-8 py-4 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-serif font-black text-[#0A192F] tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs sm:text-sm text-[#475569] font-semibold mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center space-x-3">
        {/* Blind Review Mode Badge */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] shadow-2xs">
          <EyeOff className="w-4 h-4 text-[#D97706]" />
          <span>Blind Screening Active</span>
        </div>

        {/* Responsible AI Verification Tag */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F8F5EE] text-[#0A192F] border border-[#E2D9C8] shadow-2xs">
          <Shield className="w-4 h-4 text-[#0A192F]" />
          <span>Non-Demographic Scoring</span>
        </div>

        {/* Current Operator Profile */}
        <div className="flex items-center space-x-2 pl-3 border-l-2 border-[#EFE9DD]">
          <div className="w-8 h-8 rounded-full bg-[#0A192F] text-[#FBBF24] border border-[#F59E0B] flex items-center justify-center font-black text-xs">
            HR
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-black text-[#0A192F]">Senior Recruiter</div>
            <div className="text-xs text-[#475569] font-bold">Human Decision Maker</div>
          </div>
        </div>
      </div>
    </header>
  );
};
