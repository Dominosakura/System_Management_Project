/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Target, 
  TrendingUp, 
  Cpu, 
  Users, 
  Coins, 
  Building2, 
  FileText, 
  FileCheck2, 
  UsersRound, 
  BarChart3,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { ActiveTab } from '../types';

interface HomePortalProps {
  setActiveTab: (tab: ActiveTab) => void;
}

export default function HomePortal({ setActiveTab }: HomePortalProps) {
  const services = [
    {
      id: 'kpi',
      title: 'Quản lý KPI',
      description: 'Theo dõi tiến độ hiệu suất công việc, chỉ tiêu chất lượng và cam kết dịch vụ.',
      icon: Target,
      color: 'from-amber-500 to-orange-600',
      tag: 'Hiệu Suất',
      clickable: false,
    },
    {
      id: 'investment',
      title: 'Dự án đầu tư',
      description: 'Lập danh mục đầu tư công, thẩm định tính khả thi và giải ngân vốn.',
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-600',
      tag: 'Đầu Tư',
      clickable: false,
    },
    {
      id: 'operating-system',
      title: 'Hệ thống điều hành',
      description: 'Hệ thống xử lý trực tuyến luồng dự án đến/đi, tiếp nhận và lưu ký điện tử.',
      icon: Cpu,
      color: 'from-blue-600 to-indigo-700',
      tag: 'Bàn Điều Hành',
      highlight: true,
      clickable: true,
    },
    {
      id: 'human-resources',
      title: 'Quản lý nhân sự',
      description: 'Quản lý hồ sơ công chức chuyên viên, phân công phòng ban chủ quản phối hợp.',
      icon: Users,
      color: 'from-purple-500 to-indigo-600',
      tag: 'Nhân Lực',
      clickable: false,
    },
    {
      id: 'financial',
      title: 'Quản lý tài chính',
      description: 'Lập báo cáo dự toán ngân sách, dòng tiền đầu vào đầu ra của các đề án.',
      icon: Coins,
      color: 'from-pink-500 to-rose-600',
      tag: 'Tài Chính',
      clickable: false,
    },
    {
      id: 'asset',
      title: 'Quản lý tài sản',
      description: 'Khai báo cơ sở hạ tầng, trang thiết bị máy móc kỹ thuật và nhà đất văn phòng.',
      icon: Building2,
      color: 'from-cyan-500 to-blue-600',
      tag: 'Tài Sản',
      clickable: false,
    },
    {
      id: 'document',
      title: 'Quản lý văn bản',
      description: 'Xử lý luồng thảo văn bản chỉ đạo, lưu hành tờ trình phê duyệt nội bộ.',
      icon: FileText,
      color: 'from-indigo-500 to-violet-600',
      tag: 'Văn Thư',
      clickable: false,
    },
    {
      id: 'contract',
      title: 'Quản lý hợp đồng',
      description: 'Kiểm soát điều khoản phụ lục hợp đồng thầu kéo dài, nghiệm thu thanh toán.',
      icon: FileCheck2,
      color: 'from-teal-500 to-emerald-600',
      tag: 'Hợp Đồng',
      clickable: false,
    },
    {
      id: 'customers',
      title: 'Quản lý khách hàng',
      description: 'Thông tin hồ sơ năng lực nhà thầu, theo dõi phản hồi và đánh giá tín nhiệm.',
      icon: UsersRound,
      color: 'from-fuchsia-500 to-purple-600',
      tag: 'Đối Tác',
      clickable: false,
    },
    {
      id: 'analytics',
      title: 'Báo cáo thống kê',
      description: 'Xuất biểu đồ thông tin quy hoạch tổng hợp dự án quá hạn, đúng hạn đa chiều.',
      icon: BarChart3,
      color: 'from-red-500 to-orange-600',
      tag: 'Thống Kê',
      clickable: false,
    },
  ];

  return (
    <div id="home-portal-container" className="space-y-8 animate-fade-in py-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:20px_20px]" />
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 space-y-3 text-center md:text-left max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
            Cổng điều hành tác nghiệp an toàn
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Chào mừng bạn đến với Cổng Quản trị Dự án
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Hệ thống quản lý tích hợp đầy đủ công cụ kiểm soát dự án, chỉ số hiệu suất doanh nghiệp (KPI), điều phối văn bản số, tiếp nhận đóng dấu và xử lý tờ trình dự án đến an toàn theo tiêu chuẩn số hóa.
          </p>
        </div>
        <div className="relative z-10 mt-6 md:mt-0">
          <button
            id="quick-start-btn"
            onClick={() => setActiveTab('executive-dashboard')}
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-500 shadow-md transform hover:-translate-y-0.5 transition duration-150 gap-2 cursor-pointer font-bold"
          >
            Vào Bàn Điều Hành
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grid of services */}
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Hệ thống dịch vụ liên kết</h3>
            <p className="text-xs text-slate-500">Vui lòng nhấp vào Bàn điều hành hệ thống để quản lý các quy trình tác nghiệp trực tuyến.</p>
          </div>
          <div className="text-xs font-semibold text-slate-500 mt-2 md:mt-0 font-mono">
            TỔNG CỘNG: 10 DỊCH VỤ SỐ HOÁ
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc) => {
            const IconComponent = svc.icon;
            return (
              <div
                key={svc.id}
                id={`service-card-${svc.id}`}
                onClick={() => {
                  if (svc.clickable) {
                    setActiveTab('executive-dashboard');
                  }
                }}
                className={`relative group rounded-xl p-6 bg-white border border-slate-200 shadow-sm transition-all duration-300 flex flex-col justify-between ${
                  svc.clickable 
                    ? 'cursor-pointer hover:shadow-md hover:border-blue-300 hover:ring-2 hover:ring-blue-100' 
                    : 'opacity-75 select-none bg-slate-50/50 cursor-not-allowed font-sans'
                }`}
              >
                {/* Decorative glow for highlight */}
                {svc.highlight && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-600"></span>
                  </span>
                )}
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${svc.color} text-white shadow-sm`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono tracking-wider">
                      {svc.tag}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                    {svc.title}
                  </h4>
                  <p className="text-xs text-slate-505 mt-2 leading-relaxed">
                    {svc.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className={`${svc.clickable ? 'text-blue-600' : 'text-slate-400'}`}>
                    {svc.clickable ? 'Truy cập ngay' : 'Đang phát triển...'}
                  </span>
                  {svc.clickable && (
                    <ArrowRight className="h-4 w-4 text-blue-600 transform group-hover:translate-x-1 transition-transform" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
