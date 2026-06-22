/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, LogOut, Clock, Globe, ShieldAlert, User, Bell } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  openProjectUuid?: () => void;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Adjust year to 2026 as per workspace local time context
      const formatted = now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const day = now.toLocaleDateString('vi-VN', {
        weekday: 'long',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      setTime(`${day} | ${formatted}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header id="app-header" className="bg-white border-b border-slate-250 text-slate-805 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Left section: Logo & App Title */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="bg-gradient-to-tr from-blue-500 to-indigo-600 p-2 rounded-lg shadow-inner ring-1 ring-white/10">
            <LayoutDashboard className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              HỆ THỐNG QUẢN TRỊ DỰ ÁN
            </h1>
            <p className="text-[10px] text-blue-600 font-mono font-bold tracking-widest uppercase">Executive Admin Portal</p>
          </div>
        </div>

        {/* Middle section: Navigation breadcrumbs/short-cuts */}
        <nav className="hidden md:flex space-x-1 bg-slate-50 p-1 rounded-lg border border-slate-200">
          <button
            id="nav-home"
            onClick={() => setActiveTab('home')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'home'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-505 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            Trang chủ
          </button>
          <button
            id="nav-exec"
            onClick={() => setActiveTab('executive-dashboard')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'executive-dashboard'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-550 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            Hệ thống điều hành
          </button>
        </nav>

        {/* Right section: Info, Clock, Notifications, Profiles */}
        <div className="flex items-center space-x-4">
          {/* Calendar clock */}
          <div className="hidden lg:flex items-center text-xs text-slate-600 font-mono bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200 gap-2">
            <Clock className="h-3.5 w-3.5 text-blue-605 shrink-0" />
            <span>{time || '21/06/2026 19:54:18'}</span>
          </div>

          {/* Quick notification icon */}
          <div className="relative cursor-pointer p-1.5 hover:bg-slate-100 rounded-full transition text-slate-500 hover:text-slate-800">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border border-white animate-pulse"></span>
          </div>

          {/* User profile */}
          <div className="flex items-center space-x-2 border-l border-slate-200 pl-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-slate-800">22280201e0030</p>
              <p className="text-[10px] text-blue-600 uppercase font-mono font-bold">Quản Trị Viên</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-blue-605 border border-blue-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
              <User className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
