/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  PieChart as PieIcon, 
  Send, 
  Inbox, 
  Clock, 
  AlertTriangle, 
  Play, 
  CheckCircle,
  FileCheck,
  FileX,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  FileCode
} from 'lucide-react';
import { ActiveTab, Project } from '../types';

interface ExecutiveDashboardProps {
  setActiveTab: (tab: ActiveTab) => void;
  pendingCount: number;
}

export default function ExecutiveDashboard({ setActiveTab, pendingCount }: ExecutiveDashboardProps) {
  // Card 1 parameters: Pie chart
  const pieData = [
    { name: 'Đã hoàn thành', value: 45, color: '#10b981', label: 'Màu xanh lá' },
    { name: 'Đang thực hiện', value: 25, color: '#3b82f6', label: 'Màu xanh dương' },
    { name: 'Sắp đến hạn', value: 18, color: '#f59e0b', label: 'Màu vàng' },
    { name: 'Chậm tiến độ', value: 12, color: '#ef4444', label: 'Màu đỏ' },
  ];

  const totalPie = pieData.reduce((sum, item) => sum + item.value, 0);

  // SVG parameters for standard donut segment
  let accumulatedAngle = 0;

  // Let's create a state for the hovered Pie segment to highlight it
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);

  return (
    <div id="executive-dashboard-root" className="space-y-6 animate-fade-in py-6">
      
      {/* Page Title & Breadcrumb header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
            <span className="hover:text-sky-600 cursor-pointer" onClick={() => setActiveTab('home')}>Trang chủ</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-800 font-semibold">Hệ thống điều hành</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 flex items-center gap-2">
            Hệ Thống Điều Hành Dự Án Trực Tuyến
          </h2>
        </div>
        <div id="status-tag-live" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Đang vận hành trực tuyến
        </div>
      </div>

      {/* Main Grid: 3 horizontal columns or horizontal sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ==================== CARD 1: DỰ ÁN NHẬN ĐƯỢC ==================== */}
        <div id="exec-card-received" className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <PieIcon className="h-4 w-4 text-blue-600" />
                Dự án nhận được (Thống kê)
              </h3>
              <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                Tổng: {totalPie}
              </span>
            </div>

            {/* SVG Pie / Donut Chart */}
            <div className="flex flex-col items-center justify-center my-4 space-y-4">
              <div className="relative w-44 h-44">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {pieData.map((slice, index) => {
                    const percentage = (slice.value / totalPie) * 100;
                    const strokeDasharray = `${percentage} ${100 - percentage}`;
                    const strokeDashoffset = -accumulatedAngle;
                    accumulatedAngle += percentage;

                    const isHovered = hoveredSlice === index;

                    return (
                      <circle
                        key={slice.name}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke={slice.color}
                        strokeWidth={isHovered ? "16" : "12"}
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-300 ease-out cursor-pointer hover:opacity-100 opacity-90 origin-center"
                        onMouseEnter={() => setHoveredSlice(index)}
                        onMouseLeave={() => setHoveredSlice(null)}
                      />
                    );
                  })}
                  <circle cx="50" cy="50" r="26" fill="#ffffff" />
                </svg>

                {/* Text centered inside the donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  {hoveredSlice !== null ? (
                    <>
                      <span className="text-xs text-slate-500 font-medium">
                        {pieData[hoveredSlice].name}
                      </span>
                      <span className="text-xl font-bold font-mono" style={{ color: pieData[hoveredSlice].color }}>
                        {pieData[hoveredSlice].value}%
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-slate-400 font-medium">Tỷ lệ</span>
                      <span className="text-2xl font-bold font-mono text-slate-800">100%</span>
                    </>
                  )}
                </div>
              </div>

              {/* Legends custom list */}
              <div className="grid grid-cols-2 gap-3 w-full pt-2">
                {pieData.map((item, index) => (
                  <div 
                    key={item.name}
                    onMouseEnter={() => setHoveredSlice(index)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    className={`flex items-start space-x-2 p-1.5 rounded-lg transition-all border duration-200 ${
                      hoveredSlice === index 
                        ? 'bg-slate-50 border-slate-200' 
                        : 'border-transparent'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded mt-0.5 shrink-0" style={{ backgroundColor: item.color }} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate">{item.name}</p>
                      <p className="text-[11px] font-mono text-slate-500 font-bold">{item.value} dự án</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 text-center italic">
            * Số liệu tính toán từ kết nối thời gian thực tế.
          </div>
        </div>

        {/* ==================== CARD 2: DỰ ÁN ĐI ==================== */}
        <div id="exec-card-outgoing" className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Send className="h-4 w-4 text-emerald-600" />
                Dự án đi (Cấp phát)
              </h3>
              <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                Tổng: 70
              </span>
            </div>

            {/* List of Outgoing Stats with styled indicators and icons */}
            <div className="space-y-3.5 my-3">
              {[
                { label: 'Chờ trình duyệt', val: 15, color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50', icon: Clock },
                { label: 'Chờ xử lý', val: 20, color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50', icon: Play },
                { label: 'Đã phê duyệt', val: 30, color: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50', icon: FileCheck },
                { label: 'Trình duyệt bị từ chối', val: 5, color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50', icon: FileX }
              ].map((stat) => {
                const StatIcon = stat.icon;
                return (
                  <div 
                    key={stat.label}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 hover:border-slate-200 transition-all cursor-default"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${stat.bg} ${stat.text}`}>
                        <StatIcon className="h-4 w-4 shrink-0" />
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{stat.label}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold font-mono text-slate-900">{stat.val}</span>
                      <span className="text-[10px] text-slate-400">hồ sơ</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-center rounded-xl bg-slate-50 p-2 border border-slate-100 text-xs font-medium text-slate-600 mt-2">
            Đã hoàn tất báo cáo quý I/2026
          </div>
        </div>

        {/* ==================== CARD 3: DỰ ÁN ĐẾN (GRID 2 COLS) ==================== */}
        <div id="exec-card-incoming" className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between ring-2 ring-blue-500/25">
          <div>
            <div className="flex items-center justify-between border-b border-blue-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Inbox className="h-4 w-4 text-blue-600" />
                Dự án đến (Nhận nội bộ)
              </h3>
              <span className="text-[10px] font-mono font-bold bg-blue-105 text-blue-800 px-2.5 py-0.5 rounded-full animate-pulse">
                Thao tác nhanh
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-normal mb-4">
              Xem luồng dự án liên kết đến cơ quan của bạn. Click vào <strong className="text-blue-600">"Chờ tiếp nhận"</strong> bên dưới để xem danh sách hồ sơ cần tiếp nhận đóng dấu.
            </p>

            {/* Grid 2 Columns */}
            <div className="grid grid-cols-2 gap-4">
              
              {/* Column 1 */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cột 1</div>
                
                {/* 1. Chờ tiếp nhận - CLICKABLE TO TRANSFER TO PROJECTS */}
                <div 
                  id="tab-trigger-received"
                  onClick={() => setActiveTab('received-projects')}
                  className="bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-200 hover:border-blue-300 rounded-xl p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 text-left cursor-pointer group hover:shadow-sm relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-12 h-12 bg-blue-500/10 rounded-full blur-sm" />
                  <p className="text-[11px] font-bold text-blue-800 flex items-center justify-between">
                    Chờ tiếp nhận
                    <ArrowRight className="h-3.5 w-3.5 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
                  </p>
                  <p className="text-2xl font-black font-mono text-blue-600 mt-1.5 flex items-baseline gap-1">
                    {pendingCount}
                    <span className="text-[10px] text-slate-500 font-normal">mới</span>
                  </p>
                  <div className="mt-1 flex items-center text-[9px] font-bold text-blue-650 font-serif gap-0.5">
                    Click để xử lý {pendingCount} dự án
                  </div>
                </div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Sắp đến hạn</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1">8</p>
                </div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Đề nghị trả lại</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1">4</p>
                </div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Đã hoàn thành</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1">30</p>
                </div>
              </div>

              {/* Column 2 */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cột 2</div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Chờ xử lý</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1">12</p>
                </div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Quá hạn xử lý</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1 text-red-600">3</p>
                </div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Đang xử lý</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1">22</p>
                </div>

                <div className="bg-slate-50/60 border border-slate-100 rounded-xl p-3 text-left">
                  <p className="text-[11px] font-bold text-slate-500">Nhận để biết</p>
                  <p className="text-xl font-bold font-mono text-slate-800 mt-1">15</p>
                </div>
              </div>
              
            </div>
          </div>

          <button 
            id="enter-incoming-btn"
            onClick={() => setActiveTab('received-projects')}
            className="w-full mt-5 inline-flex items-center justify-center py-2 px-4 border border-sky-300 text-xs font-bold rounded-lg text-sky-700 bg-sky-50/50 hover:bg-sky-50 hover:text-sky-800 cursor-pointer shadow-sm transition gap-1.5"
          >
            Mở Danh Sách Chờ Tiếp Nhận
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>

      {/* Auxiliary Help Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-white flex items-start space-x-3.5 shadow-sm">
        <ShieldCheck className="h-6 w-6 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-bold font-sans">Hướng dẫn thao tác điều phối:</p>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Nhấp chuột trực tiếp vào card <strong className="text-white bg-slate-805 px-1 py-0.5 rounded">Chờ tiếp nhận</strong> của hộp "Dự án đến" để truy suất phân trang 20 hồ sơ. Tại đó, quý cơ quan có thể duyệt xem chi tiết thông tin, kiểm tra hồ sơ PDF biểu mẫu, thực hiện quy trình đóng dấu pháp nhân di động bằng cách kéo dán con dấu, nhập ý kiến điều hành và chuyển giao cho các phòng ban Chủ trì/Phối hợp/Nhận để biết.
          </p>
        </div>
      </div>

    </div>
  );
}
