/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Header from './components/Header';
import HomePortal from './components/HomePortal';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import ReceivedProjects from './components/ReceivedProjects';
import { Project, ActiveTab } from './types';
import { initialProjectsList } from './data';
import { Cpu, Home, Inbox, AlertCircle, Sparkles, Building, BarChart3, HelpCircle, ArrowUpRight } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Initialize projects: all 20 projects are 'Chờ tiếp nhận'
  const [projects, setProjects] = useState<Project[]>(initialProjectsList);

  // Dynamic calculation for the stats badge
  const pendingCount = projects.filter(p => p.status === 'Chờ tiếp nhận').length;

  // Custom alert feedback for completion
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const handleProjectSuccess = () => {
    triggerToast("Hệ thống đồng bộ dữ liệu: Đã tiếp nhận và phân bổ nhân sự xử lý dự án mới thành công!");
  };

  return (
    <div id="project-admin-app" className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-850 antialiased">

      {/* 1. Global Header with Clock & Navigation shortcuts */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 2. Main Content Layout (Desktop-first with supportive sidebar block) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div id="main-layout-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT UTILITY RAIL / QUICK LINK MENUS (3 cols) */}
          <aside className="lg:col-span-3 space-y-6">

            {/* Quick Navigation Panel */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-sm space-y-4 text-white">
              <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">Bàn điều hướng</h3>
              <nav className="space-y-1">
                {[
                  { id: 'home', label: 'Cổng trang chủ', icon: Home, badge: null },
                  { id: 'executive-dashboard', label: 'Hệ thống điều hành', icon: Cpu, badge: null },
                  { id: 'received-projects', label: 'Dự án chờ tiếp nhận', icon: Inbox, badge: pendingCount > 0 ? pendingCount : null }
                ].map((item) => {
                  const Icon = item.icon;
                  const isCurrent = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`sidebar-link-${item.id}`}
                      onClick={() => setActiveTab(item.id as ActiveTab)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-lg transition cursor-pointer select-none ${isCurrent
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`h-4.5 w-4.5 ${isCurrent ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== null && (
                        <span className="bg-red-500 text-white font-mono font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Quick System Statistics Widget */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Tổng quan hệ thống</h4>
                <Sparkles className="h-4 w-4 text-blue-500" />
              </div>
              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Hồ sơ chờ tiếp nhận:</span>
                  <span id="pending-count-sidebar" className="font-bold font-mono text-blue-600">{pendingCount} dự án</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Đang tiến hành xử lý:</span>
                  <span className="font-bold font-mono text-slate-700">
                    {projects.filter(p => p.status === 'Đang xử lý').length} dự án
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Tuyển chuyển hoàn tất:</span>
                  <span className="font-bold font-mono text-emerald-600">
                    {projects.filter(p => p.status === 'Đã chuyển').length} dự án
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Từ chối / Trả lại thầu:</span>
                  <span className="font-bold font-mono text-red-600">
                    {projects.filter(p => p.status === 'Trả lại').length} hồ sơ
                  </span>
                </div>
              </div>

              {/* Dynamic trigger reset button */}
              <button
                id="reset-dashboard-data-btn"
                onClick={() => {
                  if (confirm("Đặt lại dữ liệu mô phỏng ban đầu (20 dự án)?")) {
                    setProjects(initialProjectsList);
                    triggerToast("Đã khôi phục dữ liệu 20 hồ sơ chờ tiếp nhận ban đầu!");
                  }
                }}
                className="w-full text-center text-[10px] uppercase tracking-wider font-mono font-bold py-1.5 border border-dashed border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-300 transition rounded-lg mt-2 cursor-pointer"
              >
                Reset dữ liệu mẫu
              </button>
            </div>

            {/* Online Support & Documentation Section replacement */}
            <div className="bg-slate-900 border border-slate-800 text-slate-400 rounded-xl p-5 text-xs space-y-3">
              <div className="flex items-center space-x-2 text-white">
                <HelpCircle className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                <span className="font-bold tracking-tight uppercase">QUY TRÌNH HỖ TRỢ NGHIỆP VỤ</span>
              </div>
              <div className="space-y-2 text-[11px] leading-relaxed text-slate-350">
                <p>💡 <strong>Tiếp nhận nhanh:</strong> Chọn mục "Dự án chờ tiếp nhận", xem thông tin chi tiết và bấm nút "Tiếp nhận".</p>
                <p>🖊️ <strong>Đóng mộc điện tử:</strong> Nhấp vào bất cứ điểm nào trên văn bản mô phỏng PDF để gán mộc đỏ.</p>
                <p>📨 <strong>Xét duyệt hồ sơ:</strong> Biên soạn ý kiến phê duyệt hoặc phân giao các phòng ban thụ lý tức thì.</p>
              </div>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>HỖ TRỢ KỸ THUẬT</span>
                <span className="text-blue-400 font-bold">1900 6006</span>
              </div>
            </div>

          </aside>

          {/* MAIN COMPONENT ROUTER DISPLAY FRAMEWORK (9 cols) */}
          <div className="lg:col-span-9">

            {/* Dynamic toast notification */}
            {showToast && (
              <div id="global-toast-msg" className="mb-4 p-4 rounded-xl bg-blue-600 text-white font-medium border border-blue-500 text-xs shadow-lg flex items-center gap-2 animate-fade-in justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-full bg-white/20">
                    <Sparkles className="h-4 w-4 text-white" />
                  </span>
                  <span>{toastMessage}</span>
                </div>
                <button onClick={() => setShowToast(false)} className="text-white hover:text-blue-200 font-bold px-2">✕</button>
              </div>
            )}

            {/* TAB VIEW RENDERS */}
            {activeTab === 'home' && (
              <HomePortal setActiveTab={setActiveTab} />
            )}

            {activeTab === 'executive-dashboard' && (
              <ExecutiveDashboard
                setActiveTab={setActiveTab}
                pendingCount={pendingCount}
              />
            )}

            {activeTab === 'received-projects' && (
              <ReceivedProjects
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                projects={projects}
                setProjects={setProjects}
                onProjectSuccess={handleProjectSuccess}
              />
            )}

          </div>

        </div>
      </main>

      {/* 3. Global Footer */}
      <footer id="app-footer" className="bg-slate-950 text-slate-500 text-xs py-8 border-t border-slate-900 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left space-y-1">
            <p className="font-bold text-slate-300">© 2026 HỆ THỐNG QUẢN TRỊ DỰ ÁN VIỆT NAM</p>
            <p className="text-[11px]">Chịu trách nhiệm vận hành: Cục giám định thầu & Lưu trữ dữ liệu số hóa quốc gia.</p>
          </div>
          <div className="flex items-center space-x-6 text-[11px] font-mono">
            <span className="hover:text-slate-300 cursor-pointer">Bảo mật</span>
            <span className="hover:text-slate-300 cursor-pointer">Quy trình</span>
            <span className="hover:text-slate-300 cursor-pointer">Hỗ trợ (22280201e0030)</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
