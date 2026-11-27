import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  GitCompare,
  Scale,
  ShieldCheck,
  BookOpen,
  Home,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { CustomBrandIcon } from './CustomBrandIcon';
import { api } from '../services/api';

interface SidebarProps {
  onSeedSuccess?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onSeedSuccess }) => {
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleResetSeed = async () => {
    try {
      setSeeding(true);
      setSeedMsg(null);
      const res = await api.resetAndSeedDemo();
      setSeedMsg("Demo data reloaded!");
      setTimeout(() => setSeedMsg(null), 3000);
      if (onSeedSuccess) onSeedSuccess();
      navigate('/dashboard');
    } catch (err: any) {
      setSeedMsg(err.message || "Failed to reset demo");
      setTimeout(() => setSeedMsg(null), 4000);
    } finally {
      setSeeding(false);
    }
  };

  const navItems = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Management', to: '/resumes', icon: FileText },
    { name: 'Job Descriptions', to: '/jobs', icon: Briefcase },
    { name: 'Matching Results', to: '/matching', icon: GitCompare },
    { name: 'Bias & Fairness Center', to: '/fairness', icon: Scale },
    { name: 'Human Review & Audit', to: '/audit', icon: ShieldCheck },
    { name: 'Methodology & Guide', to: '/methodology', icon: BookOpen },
  ];

  return (
    <aside
      className="w-64 bg-[#070F1E] text-white flex flex-col h-screen border-r-2 border-[#132C52] shrink-0 select-none shadow-xl"
      style={{ backgroundColor: '#070F1E', color: '#FFFFFF' }}
    >
      {/* Brand Header */}
      <div
        className="p-5 border-b-2 border-[#132C52] flex items-center space-x-3 bg-[#0A192F]"
        style={{ backgroundColor: '#0A192F' }}
      >
        <CustomBrandIcon size={38} />
        <div>
          <div className="flex items-center space-x-1.5">
            <span className="font-serif font-black text-white text-lg tracking-tight">FairMatch</span>
            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#F59E0B] text-[#0A192F]">AI</span>
          </div>
          <p className="text-[11px] text-slate-300 font-bold tracking-tight">Responsible Recruiter Portal</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
              isActive
                ? 'bg-[#0E2240] text-[#FBBF24] font-black shadow-sm'
                : 'text-slate-200 hover:bg-[#0A192F] hover:text-white'
            }`
          }
        >
          <Home className="w-4 h-4 text-[#F59E0B]" />
          <span>Product Overview</span>
        </NavLink>

        <div className="pt-3 pb-1 px-3 text-xs font-black uppercase tracking-wider text-[#FBBF24]">
          Core Workflows
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-[#0E2240] text-white border-l-4 border-[#F59E0B] font-black shadow-md'
                    : 'text-slate-200 hover:bg-[#0A192F] hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0 text-[#F59E0B]" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Demo Seed Action & Responsible Badge */}
      <div className="p-3 border-t-2 border-[#132C52] space-y-2 bg-[#0A192F]">
        <button
          onClick={handleResetSeed}
          disabled={seeding}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2.5 text-xs font-extrabold rounded-xl bg-[#0E2240] text-white hover:bg-[#132C52] hover:text-[#FBBF24] transition-colors border border-[#132C52] disabled:opacity-50 shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 text-[#F59E0B] ${seeding ? 'animate-spin' : ''}`} />
          <span>{seeding ? 'Seeding Demo Data...' : 'Reset & Seed Demo Data'}</span>
        </button>

        {seedMsg && (
          <div className="text-xs font-bold text-center text-[#FBBF24] bg-[#070F1E] border border-[#F59E0B]/40 rounded-lg px-2 py-1.5 shadow-xs">
            {seedMsg}
          </div>
        )}

        {/* Responsible AI Human-in-the-loop guarantee */}
        <div className="p-3 rounded-xl bg-[#070F1E] border border-[#132C52] text-xs space-y-1">
          <div className="flex items-center space-x-1.5 text-[#FBBF24] font-black">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Human-in-the-Loop Protocol</span>
          </div>
          <p className="text-slate-200 font-medium leading-relaxed text-[11px]">
            AI provides decision support only. Automated candidate rejections are prohibited.
          </p>
        </div>
      </div>
    </aside>
  );
};
