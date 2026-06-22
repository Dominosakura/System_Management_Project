/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  ChevronRight,
  Search,
  SlidersHorizontal,
  CornerDownRight,
  Download,
  Eye,
  Check,
  X,
  CornerUpLeft,
  Edit3,
  UserCheck,
  Briefcase,
  AlertTriangle,
  Clock,
  FileCheck2,
  Calendar,
  AlertCircle,
  Hash,
  ChevronLeft,
  MousePointerClick
} from 'lucide-react';
import { Project, ActiveTab, UrgencyType } from '../types';
import { mockEmployees, mockNumberTypes } from '../data';

interface ReceivedProjectsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  onProjectSuccess: () => void;
}

export default function ReceivedProjects({
  activeTab,
  setActiveTab,
  projects,
  setProjects,
  onProjectSuccess
}: ReceivedProjectsProps) {

  // Local states for pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('Tất cả');

  // Currently opened project for detail page
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Wizard process steps
  // null = list view, 'detail' = detail panel, 'receipt' = tiếp nhận form, 'stamp' = đóng dấu, 'transfer' = chuyển tiếp
  const [processStep, setProcessStep] = useState<'detail' | 'receipt' | 'stamp' | 'transfer' | null>(null);

  // Receipt form input states
  const [selectedReceivedNumber, setSelectedReceivedNumber] = useState<string>('2026 - Thường');
  const [receivedDateInput, setReceivedDateInput] = useState<string>('2026-06-21');
  const [deadlineInput, setDeadlineInput] = useState<string>('2026-06-30');

  // Stamp placement states
  const [stampOffset, setStampOffset] = useState({ x: 45, y: 35 });
  const [isDraggingStamp, setIsDraggingStamp] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [stampCheck, setStampCheck] = useState<boolean>(false);

  // Transfer Step states
  const [transferOpinion, setTransferOpinion] = useState<string>('');
  const [leadChecked, setLeadChecked] = useState<string[]>([]);
  const [coopChecked, setCoopChecked] = useState<string[]>([]);
  const [viewChecked, setViewChecked] = useState<string[]>([]);

  // Confirmation Dialogue block
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [alertSuccess, setAlertSuccess] = useState<boolean>(false);

  // Document Viewer States
  const [isDocViewerOpen, setIsDocViewerOpen] = useState<boolean>(false);
  const [viewerProject, setViewerProject] = useState<Project | null>(null);
  const [viewerFileName, setViewerFileName] = useState<string>('');

  const openDocViewer = (p: Project, fileName?: string) => {
    setViewerProject(p);
    setViewerFileName(fileName || p.fileName);
    setIsDocViewerOpen(true);
  };

  // Filter projects by status: 'Chờ tiếp nhận' default, search term & urgency
  const filteredProjects = projects.filter(p => {
    // Only display 'Chờ tiếp nhận' to process, but let's list all so user sees the database is alive
    const matchesStatus = p.status === 'Chờ tiếp nhận';
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUrgency = urgencyFilter === 'Tất cả' ? true : p.urgency === urgencyFilter;

    return matchesStatus && matchesSearch && matchesUrgency;
  });

  // Paginated chunks of 5 items
  const totalItems = filteredProjects.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    (currentPage - 1) * itemsPerPage + itemsPerPage
  );

  // Open detailing step
  const handleOpenDetail = (proj: Project) => {
    setSelectedProject(proj);
    setProcessStep('detail');
    // Initialize receipt input dates
    setReceivedDateInput(new Date().toISOString().split('T')[0]);
    // default deadline is +7 days
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setDeadlineInput(nextWeek.toISOString().split('T')[0]);
  };

  // Click on "Tiếp nhận" button in detail step
  const handleProceedToReceipt = () => {
    setProcessStep('receipt');
  };

  // Click on "Xác nhận đóng dấu" button inside receipt formulation
  const handleProceedToStamp = () => {
    setProcessStep('stamp');
    setStampCheck(false); // Reset confirmation checkbox
  };

  // Interactive con dấu mouse coordinates logic on simulator container box
  interface RelativeDivPointer {
    clientX: number;
    clientY: number;
    currentTarget: HTMLDivElement;
  }
  const handleContainerClickForStamp = (e: React.MouseEvent<HTMLDivElement>) => {
    // Easily click to reposition stamp natively
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Bounds check to avoid stamp overflowing edges
    const boundedX = Math.max(5, Math.min(x, 85));
    const boundedY = Math.max(5, Math.min(y, 85));

    setStampOffset({ x: boundedX, y: boundedY });
  };

  // Click on "Xác nhận đóng dấu" checkbox to proceed
  const handleProceedToTransfer = () => {
    if (!stampCheck) return;
    setProcessStep('transfer');
  };

  // Personnel toggle selections
  const toggleSelection = (empId: string, type: 'lead' | 'coop' | 'view') => {
    if (type === 'lead') {
      setLeadChecked(prev => prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]);
    } else if (type === 'coop') {
      setCoopChecked(prev => prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]);
    } else {
      setViewChecked(prev => prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]);
    }
  };

  // Submit complete wizard
  const triggerTransferSubmit = () => {
    setShowConfirmModal(true);
  };

  // Cancel dialog
  const handleCancelConfirm = () => {
    setShowConfirmModal(false);
  };

  // Agree and finalize
  const handleAgreeAndSubmit = () => {
    if (!selectedProject) return;

    // Change status of project in state
    const updatedProjects = projects.map(p => {
      if (p.id === selectedProject.id) {
        return {
          ...p,
          status: 'Đã chuyển' as const,
          receivedNumber: selectedReceivedNumber,
          processDeadline: deadlineInput,
          stampPosition: stampOffset,
          stampConfirmed: true,
          transferredOpinion: transferOpinion,
          assignedLead: leadChecked.map(lId => mockEmployees.find(e => e.id === lId)?.name || ''),
          assignedCoop: coopChecked.map(cId => mockEmployees.find(e => e.id === cId)?.name || ''),
          assignedView: viewChecked.map(vId => mockEmployees.find(e => e.id === vId)?.name || '')
        };
      }
      return p;
    });

    setProjects(updatedProjects);
    setShowConfirmModal(false);
    setAlertSuccess(true);

    // Trigger callback to parent for stats count reduction & popup alert
    setTimeout(() => {
      setAlertSuccess(false);
      setProcessStep(null);
      setSelectedProject(null);
      onProjectSuccess();
      setActiveTab('executive-dashboard');
    }, 2500);
  };

  const handleCloseDetailWizard = () => {
    setProcessStep(null);
    setSelectedProject(null);
  };

  return (
    <div id="projects-flow-root" className="space-y-6 py-6 min-h-[500px] animate-fade-in">

      {/* 1. Breadcrumb banner */}
      <nav id="projects-breadcrumb" className="bg-slate-900 border border-slate-800 text-white rounded-xl py-3 px-5 shadow-sm">
        <div className="flex items-center space-x-2 text-xs sm:text-sm font-semibold tracking-wide">
          <span className="text-slate-400 hover:text-white cursor-pointer transition-colors" onClick={() => setActiveTab('home')}>Trang chủ</span>
          <ChevronRight className="h-4 w-4 text-slate-600 shrink-0" />
          <span className="text-slate-400 hover:text-white cursor-pointer transition-colors" onClick={() => setActiveTab('executive-dashboard')}>Hệ thống điều hành</span>
          <ChevronRight className="h-4 w-4 text-slate-600 shrink-0" />
          <span className="text-blue-600 font-bold">Dự án đến</span>
          <ChevronRight className="h-4 w-4 text-slate-600 shrink-0" />
          <span className="text-white font-mono bg-slate-800 px-2.5 py-0.5 rounded-md text-[11px] font-bold">Dự án chờ tiếp nhận</span>
        </div>
      </nav>

      {/* SUCCESS ALERTS OVERLAY BANNER */}
      {alertSuccess && (
        <div id="success-alert-banner" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full border border-emerald-100 shadow-2xl text-center space-y-4 transform scale-100 transition-transform">
            <div className="inline-flex p-3 rounded-full bg-emerald-50 text-emerald-600 border-2 border-emerald-500 animate-bounce">
              <FileCheck2 className="h-10 w-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Xử Lý & Chuyển Dự Án Thành Công</h3>
            <div className="text-slate-600 text-xs leading-relaxed space-y-2">
              <p>Hồ sơ dự án: <strong className="text-slate-900">{selectedProject?.name}</strong> đã hoàn thành ký đóng dấu, lập ý kiến và chuyển tiếp thành công đến cá nhân phụ trách phụ lục và các ban ngành liên đới.</p>
              <p className="font-semibold text-emerald-700">Hệ thống đang đồng bộ dữ liệu thống kê trực tuyến...</p>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-500 h-full w-full animate-[loading_2.5s_ease-out]" style={{ animationFillMode: 'forwards' }} />
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION WIZARD POPUP MODAL */}
      {showConfirmModal && (
        <div id="confirm-transfer-modal" className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-6 text-center space-y-3.5">
              <div className="inline-flex p-3 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Chuyển tiếp dự án quan trọng</h2>
              <p className="text-xs text-slate-505 leading-relaxed">
                Bạn có chắc chắn muốn thực hiện đóng dấu và chuyển tiếp hồ sơ này cho các nhân sự đã thiết kế quy trình xử lý không? Thao tác này sẽ tự động phân loại, lưu kho hồ sơ, và gửi thông báo điện tử đến hòm thư nghiệp vụ đối tượng.
              </p>

              <div className="bg-slate-50 text-left p-3 rounded-lg text-[11px] text-slate-600 space-y-1 font-sans border border-slate-100">
                <p><strong>Mã dự án:</strong> {selectedProject?.id}</p>
                <p><strong>Đơn vị ký phát:</strong> {selectedProject?.sender}</p>
                <p><strong>Số tiếp nhận:</strong> {selectedReceivedNumber}</p>
                <p><strong>Ý kiến chỉ đạo:</strong> {transferOpinion ? `"${transferOpinion.substring(0, 100)}..."` : "(Không ghi ý kiến)"}</p>
                <p><strong>Chủ trì phối hợp:</strong> {(leadChecked.length + coopChecked.length + viewChecked.length)} nhân sự tiếp nhận</p>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                id="confirm-reject"
                onClick={handleCancelConfirm}
                className="px-4 py-2 text-xs font-semibold text-slate-655 hover:bg-slate-200/60 rounded-md border border-slate-300 transition shrink-0 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                id="confirm-agree"
                onClick={handleAgreeAndSubmit}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md transition hover:shadow shrink-0 cursor-pointer"
              >
                Đồng ý chuyển
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================= CASE 1: MASTER LIST TABLE VIEW ======================= */}
      {processStep === null ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Dự án chờ tiếp nhận</h3>
              <p className="text-xs text-slate-500">Danh mục 20 hồ sơ đến từ bên ngoài cần được phê duyệt, lưu bản biểu mẫu đóng dấu công ty và hoàn chỉnh luồng chỉ đạo chuyển tiếp.</p>
            </div>

            {/* Total items stats counter */}
            <div className="flex items-center space-x-3 text-xs">
              <span className="font-medium text-slate-500">Mức độ khẩn cấp:</span>
              <div className="flex gap-1.5">
                {['Tất cả', 'Khẩn cấp', 'Bình thường', 'Thường'].map((f) => (
                  <button
                    key={f}
                    onClick={() => {
                      setUrgencyFilter(f);
                      setCurrentPage(1); // reset to page 1
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium text-[11px] transition ${urgencyFilter === f
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick search and control line */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="project-search-input"
                type="text"
                placeholder="Tìm dự án, đơn vị gửi, mã số..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 pr-4 py-1.5 w-full text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
            <div className="text-[11px] font-mono text-slate-450 font-bold ml-auto shrink-0 uppercase bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
              Tìm thấy: {filteredProjects.length} / 20 dự án
            </div>
          </div>

          {/* TABLE OF PROJECTS */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-inner bg-slate-50/20">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 text-white border-b border-slate-200 text-xs font-bold uppercase tracking-wider font-mono">
                  <th className="py-3 px-4 text-center w-12">STT</th>
                  <th className="py-3 px-4 text-center w-28">Thao tác</th>
                  <th className="py-3 px-3">Loại</th>
                  <th className="py-3 px-4">Đơn vị gửi</th>
                  <th className="py-3 px-4">Loại dự án</th>
                  <th className="py-3 px-4 max-w-sm">Tên dự án</th>
                  <th className="py-3 px-4 text-center w-28">Độ khẩn</th>
                  <th className="py-3 px-4 w-32">Ngày giờ</th>
                  <th className="py-3 px-4 w-28">File</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs text-slate-700 bg-white">
                {paginatedProjects.length > 0 ? (
                  paginatedProjects.map((p, idx) => {
                    const trueIndex = (currentPage - 1) * itemsPerPage + idx + 1;
                    return (
                      <tr
                        key={p.id}
                        className={`hover:bg-indigo-50/40 transition-colors duration-150 ${p.urgency === 'Khẩn cấp' ? 'bg-red-50/15' : ''
                          }`}
                      >
                        <td className="py-3 px-4 text-center font-bold font-mono text-slate-500">{trueIndex}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            id={`action-process-${p.id}`}
                            onClick={() => handleOpenDetail(p)}
                            className="bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white px-2.5 py-1 rounded-md border border-sky-200 text-[10px] font-bold transition inline-flex items-center gap-1 cursor-pointer shadow-sm"
                          >
                            <Eye className="h-3 w-3 shrink-0" />
                            Chi tiết
                          </button>
                        </td>
                        <td className="py-3 px-3 shrink-0">
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold uppercase">
                            ĐẾN
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{p.sender}</td>
                        <td className="py-3 px-4 font-medium text-slate-500 leading-relaxed max-w-xs truncate">{p.projectType}</td>
                        <td className="py-3 px-4">
                          {/* Clickable title triggers detailed view */}
                          <p
                            id={`title-trigger-${p.id}`}
                            onClick={() => handleOpenDetail(p)}
                            className="font-bold text-slate-800 hover:text-sky-600 transition cursor-pointer text-xs underline decoration-dotted underline-offset-4 decoration-indigo-400 font-sans leading-relaxed text-left"
                          >
                            {p.name}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 my-0.5 inline-flex text-[10px] font-semibold rounded-full font-mono ${p.urgency === 'Khẩn cấp'
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : p.urgency === 'Bình thường'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}>
                            {p.urgency}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-500">{p.dateTime}</td>
                        <td className="py-3 px-4">
                          <div
                            onClick={() => openDocViewer(p)}
                            className="flex items-center space-x-1 font-mono text-[11px] text-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 px-2 py-1 rounded border border-indigo-100 cursor-pointer hover:border-indigo-300 transition duration-150"
                          >
                            <FileText className="h-3 w-3 shrink-0 text-red-500" />
                            <span className="truncate max-w-[80px]" title={p.fileName}>{p.fileName}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400 font-medium font-sans">
                      Không tìm thấy dự án nào khớp với điều kiện lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION PANEL */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 bg-white px-2">
            <div className="text-xs text-slate-500">
              Hiển thị <span className="font-semibold text-slate-800">{(currentPage - 1) * itemsPerPage + 1}</span> - <span className="font-semibold text-slate-800">{Math.min(currentPage * itemsPerPage, filteredProjects.length)}</span> trên tổng số <span className="font-semibold text-slate-800">{filteredProjects.length}</span> dự án chờ tiếp nhận
            </div>

            <div className="flex items-center space-x-1">
              <button
                id="pagination-prev"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1 px-2 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 disabled:opacity-40 transition-colors cursor-pointer flex items-center gap-0.5"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Trước
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNumber = idx + 1;
                return (
                  <button
                    key={pageNumber}
                    id={`pagination-page-${pageNumber}`}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`w-7.5 h-7.5 text-xs font-bold rounded-lg transition-all ${currentPage === pageNumber
                      ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-200'
                      : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                id="pagination-next"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1 px-2 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 disabled:opacity-40 transition-colors cursor-pointer flex items-center gap-0.5"
              >
                Sau
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

        </div>
      ) : (
        /* WIZARD SCREENS */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Main Wizard Flow Box (Left 8 cols) */}
          <div className="lg:col-span-8 space-y-6">

            {/* Step trackers */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">TIẾN TRÌNH XỬ LÝ HỒ SƠ:</span>
                <span className="text-[10px] font-mono text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full">{selectedProject?.id}</span>
              </div>
              <div className="grid grid-cols-4 gap-2 mt-3">
                {[
                  { key: 'detail', label: '1. Xem chi tiết' },
                  { key: 'receipt', label: '2. Nhập thông tin' },
                  { key: 'stamp', label: '3. Đóng dấu số' },
                  { key: 'transfer', label: '4. Chuyển chỉ đạo' }
                ].map((step, idx) => {
                  const isCurrent = processStep === step.key;
                  const stepIndex = ['detail', 'receipt', 'stamp', 'transfer'].indexOf(processStep || '');
                  const isPast = stepIndex > idx;

                  return (
                    <div
                      key={step.key}
                      className={`text-center py-2 px-1.5 rounded-lg border text-xs font-bold transition ${isCurrent
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm scale-[1.02]'
                        : isPast
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-50 border-slate-100 text-slate-400'
                        }`}
                    >
                      {step.label}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CURRENT CONTENT TO DISPLAY BASED ON processStep */}

            {/* ===================== STEP 1: DETAILED COMPONENT LAYOUT ===================== */}
            {processStep === 'detail' && selectedProject && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">CHI TIẾT DỰ ÁN ĐẾN</h3>
                    <p className="text-[11px] text-slate-300 font-mono mt-1">Lưu hành nội bộ - Đóng dấu pháp định điện tử</p>
                  </div>
                  <span className="text-xs font-bold bg-blue-600 border border-blue-400 px-2.5 py-0.5 rounded font-mono">STT: {selectedProject.stt}</span>
                </div>

                <div className="p-6 space-y-6">

                  {/* Card Thông tin chi tiết dự án */}
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/80 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">Thông tin chi tiết dự án</span>
                      <span className="text-xs font-mono text-slate-500 font-bold">Mã ID: {selectedProject.id}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
                      <div>
                        <p className="text-slate-400 font-medium">Tên dự án:</p>
                        <p id="detail-project-name" className="text-slate-950 font-bold mt-0.5 text-sm leading-relaxed">{selectedProject.name}</p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Đơn vị ban hành / Gửi:</p>
                        <p id="detail-project-sender" className="text-slate-950 font-extrabold mt-0.5 text-sm">{selectedProject.sender}</p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Người ký duyệt:</p>
                        <p id="detail-project-signer" className="text-slate-800 font-bold mt-0.5">{selectedProject.signer}</p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Loại dự án điều phối:</p>
                        <p id="detail-project-type" className="text-slate-800 font-semibold mt-0.5">{selectedProject.projectType || 'Đầu tư phát triển hạ tầng'}</p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Tổng số trang tài liệu:</p>
                        <p id="detail-project-pages" className="text-slate-800 font-mono font-bold mt-0.5">{selectedProject.pages} trang (Quy chuẩn kỹ thuật)</p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Độ khẩn cấp hành chính:</p>
                        <span id="detail-project-urgency" className={`mt-1 font-mono inline-flex px-2 py-0.5 rounded text-[11px] font-bold ${selectedProject.urgency === 'Khẩn cấp' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                          }`}>
                          {selectedProject.urgency}
                        </span>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Ngày lập dự án:</p>
                        <p id="detail-project-date" className="text-slate-800 font-bold mt-0.5">{selectedProject.projectDate}</p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Ngày giờ dự án đến hệ thống:</p>
                        <p id="detail-project-received-date" className="text-slate-800 font-bold mt-0.5">{selectedProject.receivedDate} (Đúng hẹn)</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200">
                      <p className="text-slate-400 font-medium text-xs">Nội dung tóm tắt sơ bộ:</p>
                      <p className="text-slate-700 leading-relaxed mt-1 text-xs">{selectedProject.description}</p>
                    </div>
                  </div>

                  {/* Card File đính kèm */}
                  <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-5 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-200/80">
                      <FileText className="h-4 w-4 text-red-500" />
                      File tài liệu đính kèm kèm hồ sơ ({selectedProject.fileName})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                      <div
                        onClick={() => openDocViewer(selectedProject, "DinhKe_BieuMau_01.pdf")}
                        className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between hover:shadow-xs transition cursor-pointer hover:border-slate-350"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <div className="bg-red-50 text-red-600 p-2 rounded-lg font-mono text-[10px] font-bold shrink-0">
                            PDF
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">File biểu mẫu dự án</p>
                            <p className="text-[10px] font-mono text-slate-400">DinhKe_BieuMau_01.pdf</p>
                          </div>
                        </div>
                        <button className="text-slate-500 hover:text-indigo-600 p-1 rounded-md hover:bg-slate-100" title="Tải xuống">
                          <Download className="h-4 w-4" />
                        </button>
                      </div>

                      <div
                        onClick={() => openDocViewer(selectedProject, selectedProject.fileName)}
                        className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between hover:shadow-xs transition cursor-pointer hover:border-slate-350"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <div className="bg-red-50 text-red-600 p-2 rounded-lg font-mono text-[10px] font-bold shrink-0">
                            PDF
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">File PDF dự án chi tiết</p>
                            <p className="text-[10px] font-mono text-slate-400">{selectedProject.fileName}</p>
                          </div>
                        </div>
                        <button className="text-slate-500 hover:text-indigo-600 p-1 rounded-md hover:bg-slate-100" title="Tải xuống">
                          <Download className="h-4 w-4" />
                        </button>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Processing controls footer */}
                <div className="bg-slate-50 px-6 py-4 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    id="action-btn-back"
                    onClick={handleCloseDetailWizard}
                    className="mr-auto inline-flex items-center justify-center p-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
                  >
                    quay lại danh sách
                  </button>
                  <button
                    id="action-btn-close"
                    onClick={handleCloseDetailWizard}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 border border-slate-200 rounded-lg transition cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    id="action-btn-notes"
                    onClick={() => alert(`Lưu ý ghi chú tạm cho dự án ${selectedProject.id}: Sắp xếp điều phối nhanh để hoàn tất tiến độ chung.`)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition cursor-pointer"
                  >
                    Ghi chú
                  </button>
                  <button
                    id="action-btn-return"
                    onClick={() => {
                      if (confirm("Bạn có muốn trả lại hồ sơ dự án này cho đơn vị gửi điều chỉnh?")) {
                        const updated = projects.map(p => p.id === selectedProject.id ? { ...p, status: 'Trả lại' as const } : p);
                        setProjects(updated);
                        alert("Đã gửi thông báo trả lại hồ sơ.");
                        handleCloseDetailWizard();
                      }
                    }}
                    className="px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition cursor-pointer"
                  >
                    Trả lại
                  </button>
                  <button
                    id="action-btn-accept"
                    onClick={handleProceedToReceipt}
                    className="px-5 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition hover:shadow-md cursor-pointer"
                  >
                    Tiếp nhận
                  </button>
                </div>
              </div>
            )}

            {/* ===================== STEP 2: RECEIPT DEVELOPMENT INFO FORM ===================== */}
            {processStep === 'receipt' && selectedProject && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
                <div className="bg-slate-900 px-6 py-4 text-white">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">TIẾP NHẬN DỰ ÁN ĐẾN</h3>
                  <p className="text-xs text-slate-300 mt-1">Cấp mã số hệ thống và cài đặt hạn xử lý cho: "{selectedProject.name}"</p>
                </div>

                <div className="p-6 space-y-6">
                  {/* Informational project banner static card */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2">
                    <p className="font-bold text-slate-900 border-b border-slate-250 pb-1.5 uppercase text-[10px] tracking-wider text-blue-700">Thông tin dự án đến</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                      <p><strong>Mã dự án:</strong> {selectedProject.id}</p>
                      <p><strong>Loại dự án:</strong> {selectedProject.projectType}</p>
                      <p><strong>Người ký:</strong> {selectedProject.signer}</p>
                      <p><strong>Đơn vị ban hành:</strong> {selectedProject.sender}</p>
                      <p><strong>Tổng số trang:</strong> {selectedProject.pages} trang</p>
                      <p><strong>Độ khẩn cấp:</strong> {selectedProject.urgency}</p>
                    </div>
                  </div>

                  {/* Informational receipt cards and controls */}
                  <div className="bg-blue-50/40 p-5 rounded-xl border border-blue-100 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider pb-2 border-b border-blue-200">
                      Thông tin tiếp nhận văn thư hành chính
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                      {/* Đơn vị nhận */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-605 mb-1">Đơn vị tiếp nhận:</label>
                        <input
                          type="text"
                          disabled
                          value={selectedProject.sender}
                          className="w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-slate-100 text-slate-600 font-bold"
                        />
                      </div>

                      {/* Số dự án (Combobox) */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Số dự án tiếp nhận (Số hệ thống):</label>
                        <select
                          id="select-received-number"
                          value={selectedReceivedNumber}
                          onChange={(e) => setSelectedReceivedNumber(e.target.value)}
                          className="w-full p-2.5 text-xs rounded-lg border border-indigo-200 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                          {mockNumberTypes.map(num => (
                            <option key={num} value={num}>{num}</option>
                          ))}
                        </select>
                      </div>

                      {/* Ngày đến */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Ngày đến (Ngày tiếp nhận thực tế):</label>
                        <div className="relative">
                          <input
                            id="input-received-date"
                            type="date"
                            value={receivedDateInput}
                            onChange={(e) => setReceivedDateInput(e.target.value)}
                            className="w-full p-2.5 text-xs rounded-lg border border-slate-200 text-slate-800 font-mono font-bold"
                          />
                        </div>
                      </div>

                      {/* Hạn xử lý */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Hạn đóng dấu & xử lý chỉ thị:</label>
                        <input
                          id="input-deadline-date"
                          type="date"
                          value={deadlineInput}
                          onChange={(e) => setDeadlineInput(e.target.value)}
                          className="w-full p-2.5 text-xs rounded-lg border-red-200 bg-red-50/30 text-amber-900 font-mono font-bold ring-1 ring-red-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                      </div>

                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    id="receipt-btn-close"
                    onClick={() => setProcessStep('detail')}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                  >
                    Quay lại
                  </button>
                  <button
                    id="receipt-btn-confirm"
                    onClick={handleProceedToStamp}
                    className="px-5 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm hover:shadow transition cursor-pointer"
                  >
                    Xác nhận đóng dấu
                  </button>
                </div>
              </div>
            )}

            {/* ===================== STEP 3: DOCUMENT STAMPER COMPONENT ===================== */}
            {processStep === 'stamp' && selectedProject && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
                <div className="bg-slate-900 px-6 py-4 text-white">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">GÁN ĐÓNG DẤU CHIÊU ĐỊNH</h3>
                  <p className="text-xs text-slate-300 mt-1">Đóng mọc đỏ lưu ký: nhấp trực tiếp vào bản vẽ PDF để định vị con dấu văn thư</p>
                </div>

                <div className="p-6 space-y-6">

                  {/* Top explanation text box */}
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-950 flex items-start gap-2">
                    <MousePointerClick className="h-4 w-4 text-blue-605 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <p className="font-bold">Hướng dẫn đóng dấu di chuyển:</p>
                      <p className="mt-0.5">Vị trí hiện tại: <strong>Cột ngang {Math.round(stampOffset.x)}% - Hàng dọc {Math.round(stampOffset.y)}%</strong>. Quý quản trị có thể<strong> nhấp chuột trực tiếp lên trang văn bản mô phỏng PDF</strong> bên dưới để đổi dải tọa độ dấu ngay tức khắc.</p>
                    </div>
                  </div>

                  {/* Simulated PDF container canvas with drag and drop or direct positioning */}
                  <div className="border border-slate-300 rounded-xl overflow-hidden bg-slate-100 p-6 flex items-center justify-center relative shadow-inner">

                    {/* Simulated white standard letter page sheet */}
                    <div
                      id="pdf-stamp-container"
                      onClick={handleContainerClickForStamp}
                      className="bg-white border border-slate-350 shadow-lg w-full max-w-xl aspect-[1/1.41] relative p-8 select-none cursor-crosshair overflow-hidden"
                    >
                      {/* Watermark grid backdrops to feel like official paper */}
                      <div className="absolute inset-0 bg-grid-slate-100/[0.15] bg-[size:16px_16px] pointer-events-none" />

                      {/* PDF Text Simulation inside paper sheet */}
                      <div className="space-y-4 pointer-events-none text-[8px] sm:text-[10px] text-zinc-400 font-sans leading-relaxed">

                        <div className="flex justify-between border-b border-zinc-200 pb-2 mb-4">
                          <span className="font-bold uppercase text-[7px] sm:text-[9px] text-zinc-500">QUYẾT ĐỊNH BAN HÀNH QUY HOẠCH</span>
                          <span className="font-mono text-[7px] sm:text-[9px] text-zinc-500">SỐ: {selectedReceivedNumber}</span>
                        </div>

                        <div className="text-center font-bold text-zinc-800 uppercase tracking-wider text-[11px] sm:text-[13px] border-b pb-2">
                          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                          <p className="text-[7px] sm:text-[9px] lowercase font-normal tracking-normal italic mt-0.5">Độc lập - Tự do - Hạnh phúc</p>
                        </div>

                        <div className="py-4 space-y-3">
                          <p className="font-bold text-zinc-700 uppercase">Tên Dự án: {selectedProject.name}</p>
                          <p className="font-semibold text-zinc-600">Đơn vị trình: {selectedProject.sender}</p>
                          <p className="indent-4 text-justify">Căn cứ theo đề văn biểu mẫu công ty ngày {selectedProject.projectDate}, đại diện ban pháp chế thẩm định và lập kế hoạch phối hợp liên ngành. Ban Giám đốc phê chuẩn tiếp nhận hồ sơ số {String(selectedProject.stt).padStart(2, '0')} lưu trữ tại tệp tài liệu {selectedProject.fileName}.</p>
                          <p className="indent-4 text-justify">Các phòng ban phụ trách chủ trì phối hợp bao gồm phòng Kế hoạch thầu, phòng Tài chính doanh nghiệp chịu trách nhiệm lên lịch nghiệm thu phụ lục thầu.</p>
                        </div>

                        {/* Signatures simulation */}
                        <div className="pt-20 flex justify-between">
                          <div className="text-center">
                            <p className="font-bold uppercase text-zinc-500">Người Gửi Hồ Sơ</p>
                            <p className="h-10" />
                            <p className="font-bold text-zinc-600 font-mono">{selectedProject.signer}</p>
                          </div>

                          <div className="text-center">
                            <p className="font-bold uppercase text-zinc-500">Tổng Giám Đốc Phê Duyệt</p>
                            <p className="text-sky-500 font-serif italic py-1 text-[12px] sm:text-[15px] opacity-25">Lê Văn Thái</p>
                            <p className="font-bold text-zinc-600 font-sans">ĐÃ KÝ DUYỆT ĐIỆN TỬ</p>
                          </div>
                        </div>

                      </div>

                      {/* INTERACTIVE RED STAMP / CON DẤU ĐỒNG BỘ */}
                      <div
                        id="interactive-red-stamp"
                        style={{
                          left: `${stampOffset.x}%`,
                          top: `${stampOffset.y}%`,
                          transform: 'translate(-50%, -50%) rotate(-4deg)'
                        }}
                        className="absolute w-32 sm:w-36 h-32 sm:h-36 rounded-full border-4 border-red-600 flex flex-col items-center justify-center p-2 text-center bg-red-100/60 shadow-md ring-1 ring-red-500 pointer-events-none transition-all duration-300"
                        title="Vị trí con dấu đóng"
                      >
                        {/* Realistic star center */}
                        <div className="absolute inset-2 rounded-full border border-dashed border-red-500 opacity-20" />
                        <div className="text-[14px] sm:text-[16px] font-black uppercase text-red-605 tracking-widest leading-none">ĐẾN</div>

                        <div className="w-11/12 h-px bg-red-600 my-0.5 opacity-80" />

                        <div className="text-[9px] sm:text-[11px] font-bold text-red-650 uppercase tracking-normal">SỐ: {String(selectedProject.stt).padStart(2, '0')}</div>

                        <div className="text-[8px] sm:text-[9px] text-red-650 font-extrabold font-serif tracking-tighter truncate max-w-[110px] uppercase leading-none">
                          {selectedProject.sender.replace('Công Ty TNHH', 'Cty')}
                        </div>

                        <div className="w-11/12 h-px bg-red-600 my-0.5 opacity-80" />

                        <div className="text-[9px] sm:text-[10px] font-bold text-red-650 font-mono mt-0.5">
                          31/01/2026
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* Mandatory Checkbox component */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                    <label className="flex items-center space-x-3.5 cursor-pointer select-none">
                      <input
                        id="checkbox-stamp-confirm"
                        type="checkbox"
                        checked={stampCheck}
                        onChange={(e) => setStampCheck(e.target.checked)}
                        className="w-5.5 h-5.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer accent-blue-605 shrink-0"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">Xác nhận vị trí đóng dấu pháp nhân</span>
                        <p className="text-[11px] text-slate-505 mt-0.5 font-normal">Tôi cam kết vị trí đặt con dấu trên đây đúng quy cách văn bản hành chính để thực chuyển tiếp.</p>
                      </div>
                    </label>
                  </div>

                </div>

                <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    id="stamp-btn-prev"
                    onClick={() => setProcessStep('receipt')}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                  >
                    Quay lại
                  </button>
                  <button
                    id="stamp-btn-confirm"
                    onClick={handleProceedToTransfer}
                    disabled={!stampCheck}
                    className={`px-5 py-2 text-xs font-extrabold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer ${stampCheck
                      ? 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                      }`}
                  >
                    Xác nhận vị trí đóng {stampCheck ? '✓' : ''}
                  </button>
                </div>
              </div>
            )}

            {/* ===================== STEP 4: TRANSFER CHUYỂN DỰ ÁN ADVICE FORM ===================== */}
            {processStep === 'transfer' && selectedProject && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
                <div className="bg-slate-900 px-6 py-4 text-white">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">CHỬ CHỈ ĐẠO ĐIỀU PHỐI DỰ ÁN</h3>
                  <p className="text-xs text-slate-300 mt-1">Soạn thảo ý kiến phê duyệt & phân công nhân sự chủ trì phối hợp phòng ban</p>
                </div>

                <div className="p-6 space-y-6">

                  {/* Textarea: Ý kiến chuyển */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label id="opinion-label" className="text-xs font-bold text-slate-700">Ý kiến chỉ đạo chuyển giao (Tối đa 12.000 ký tự):</label>
                      <span className="text-[10px] font-mono text-slate-400 font-semibold">{transferOpinion.length} / 12,000 ký tự</span>
                    </div>
                    <textarea
                      id="textarea-opinion"
                      placeholder="Nhập ý kiến chỉ đạo của Ban Giám đốc về đề án thầu... Ví dụ: Giao phòng Kế hoạch làm đầu mối thầu thầm định tính khả năng triển khai, phòng Tài chính kiểm tra rà soát tiến độ giải ngân trước ngày 30/06/2026."
                      value={transferOpinion}
                      onChange={(e) => {
                        if (e.target.value.length <= 12000) {
                          setTransferOpinion(e.target.value);
                        }
                      }}
                      rows={4}
                      className="w-full p-3 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-sans text-slate-800 leading-relaxed"
                    />
                  </div>

                  {/* Personnel checklist split into 3 groups: Chủ trì, Phối hợp, Nhận để biết */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-1.5 border-b border-slate-200">
                      Danh sách phân bổ cá nhân tiếp nhận
                    </h4>

                    {/* Group lists layout grids */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                      {/* Group 1: CHỦ TRÌ */}
                      <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-100 flex flex-col h-[280px]">
                        <p className="text-[11px] font-black uppercase text-emerald-800 border-b border-emerald-200 pb-1.5 mb-2.5 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          Chủ trì chính
                        </p>
                        <div className="overflow-y-auto space-y-1.5 flex-1 pr-1 border border-transparent">
                          {mockEmployees.map((emp) => {
                            const isChecked = leadChecked.includes(emp.id);
                            return (
                              <label key={`lead-${emp.id}`} className="flex items-center space-x-2 p-1.5 rounded hover:bg-emerald-100/50 cursor-pointer select-none text-[11px]">
                                <input
                                  id={`checkbox-lead-${emp.id}`}
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleSelection(emp.id, 'lead')}
                                  className="w-4 h-4 text-emerald-600 bg-white rounded border-emerald-300 focus:ring-emerald-505 cursor-pointer accent-emerald-600"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-800 truncate" title={emp.name}>{emp.name}</p>
                                  <p className="text-[10px] text-zinc-500 font-mono truncate" title={emp.role}>{emp.role}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                        <div className="text-[9px] font-bold text-emerald-700 bg-white border border-emerald-100 p-1.5 mt-2 rounded font-mono text-center">
                          Đã chọn: {leadChecked.length} nhân sự
                        </div>
                      </div>

                      {/* Group 2: PHỐI HỢP */}
                      <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100 flex flex-col h-[280px]">
                        <p className="text-[11px] font-black uppercase text-blue-800 border-b border-blue-200 pb-1.5 mb-2.5 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                          Phối hợp xử lý
                        </p>
                        <div className="overflow-y-auto space-y-1.5 flex-1 pr-1 border border-transparent">
                          {mockEmployees.map((emp) => {
                            const isChecked = coopChecked.includes(emp.id);
                            return (
                              <label key={`coop-${emp.id}`} className="flex items-center space-x-2 p-1.5 rounded hover:bg-blue-100/50 cursor-pointer select-none text-[11px]">
                                <input
                                  id={`checkbox-coop-${emp.id}`}
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleSelection(emp.id, 'coop')}
                                  className="w-4 h-4 text-blue-600 bg-white rounded border-blue-300 focus:ring-blue-505 cursor-pointer accent-blue-600"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-800 truncate" title={emp.name}>{emp.name}</p>
                                  <p className="text-[10px] text-zinc-500 font-mono truncate" title={emp.role}>{emp.role}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                        <div className="text-[9px] font-bold text-blue-700 bg-white border border-blue-100 p-1.5 mt-2 rounded font-mono text-center">
                          Đã chọn: {coopChecked.length} nhân sự
                        </div>
                      </div>

                      {/* Group 3: NHẬN ĐỂ BIẾT */}
                      <div className="bg-slate-100/60 p-4 rounded-xl border border-slate-200 flex flex-col h-[280px]">
                        <p className="text-[11px] font-black uppercase text-slate-800 border-b border-slate-300 pb-1.5 mb-2.5 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-slate-500 shrink-0" />
                          Nhận để biết
                        </p>
                        <div className="overflow-y-auto space-y-1.5 flex-1 pr-1 border border-transparent">
                          {mockEmployees.map((emp) => {
                            const isChecked = viewChecked.includes(emp.id);
                            return (
                              <label key={`view-${emp.id}`} className="flex items-center space-x-2 p-1.5 rounded hover:bg-slate-200/80 cursor-pointer select-none text-[11px]">
                                <input
                                  id={`checkbox-view-${emp.id}`}
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleSelection(emp.id, 'view')}
                                  className="w-4 h-4 text-slate-600 bg-white rounded border-slate-300 focus:ring-slate-400 cursor-pointer accent-slate-500"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-800 truncate" title={emp.name}>{emp.name}</p>
                                  <p className="text-[10px] text-zinc-500 font-mono truncate" title={emp.role}>{emp.role}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                        <div className="text-[9px] font-bold text-slate-605 bg-white border border-slate-200 p-1.5 mt-2 rounded font-mono text-center">
                          Đã chọn: {viewChecked.length} nhân sự
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

                <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    id="transfer-btn-prev"
                    onClick={() => setProcessStep('stamp')}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition cursor-pointer font-mono"
                  >
                    Quay lại bước 3
                  </button>
                  <button
                    id="transfer-btn-draft"
                    onClick={() => alert("Đã ghi lại dưới dạng bản nháp tạm thời thành công.")}
                    className="px-4 py-2 text-xs font-semibold text-slate-705 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition overflow-hidden cursor-pointer"
                  >
                    Ghi lại
                  </button>
                  <button
                    id="transfer-btn-submit"
                    onClick={triggerTransferSubmit}
                    disabled={leadChecked.length === 0 && coopChecked.length === 0 && viewChecked.length === 0}
                    className={`px-6 py-2.5 text-xs font-bold rounded-lg transition-all text-white flex items-center gap-1 cursor-pointer ${(leadChecked.length > 0 || coopChecked.length > 0 || viewChecked.length > 0)
                      ? 'bg-emerald-600 hover:bg-emerald-500 hover:shadow shadow-sm'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                      }`}
                  >
                    Chuyển dự án
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Sidebar wizard shortcuts (Right 4 cols) */}
          <div className="lg:col-span-4 space-y-6 shrink-0">

            {/* Quick overview of Selected Project */}
            {selectedProject && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100">Đối tượng xử lý</h4>

                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg shrink-0 mt-0.5">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Tên dự án</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-0.5 leading-normal">{selectedProject.name}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="bg-slate-50 text-slate-600 p-2 rounded-lg shrink-0 mt-0.5">
                      <SlidersHorizontal className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Đơn vị ban hành</p>
                      <p className="text-xs font-extrabold text-zinc-900 mt-0.5">{selectedProject.sender}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-mono">Phiên bản Số nhận</p>
                      <p className="text-xs font-bold text-slate-700 mt-0.5">{selectedReceivedNumber || 'Chưa cấp'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-mono">Hạn đóng mộc</p>
                      <p className="text-xs font-bold text-red-650 mt-0.5">{deadlineInput || 'Chưa cài'}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 border border-slate-200 text-[11px] text-slate-505 leading-normal">
                  <strong>Trạng thái:</strong> Hệ thống lưu hành trực tuyển định vị mã tài liệu {selectedProject.id}. Quý văn thư khi đi qua các bước được tự động ghi nhận nhật ký thao tác bởi quản trị viên.
                </div>
              </div>
            )}

            {/* Quick FAQ / Guidelines accordion */}
            <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">quy chế văn thư 2026</h4>
              <div className="space-y-3.5 text-xs text-slate-350 leading-relaxed font-sans">
                <div className="space-y-1">
                  <p className="text-white font-semibold">1. Tiếp nhận số:</p>
                  <p>Mỗi dự án thầu từ bên ngoài phải được xác minh người ký, loại hồ sơ dự án thầu, tổng số trang biểu mẫu đúng pháp quy.</p>
                </div>
                <div className="space-y-1">
                  <p className="text-white font-semibold">2. Nguyên tắc đóng dấu:</p>
                  <p>Cần kéo rê hoặc nhấp chuột vào dải vị trí trống trên tài liệu để con dấu ĐẾN không đè mất chữ ký của cá nhân ban hành ban đầu.</p>
                </div>
                <div className="space-y-1">
                  <p className="text-white font-semibold">3. Cơ cấu điều phối hành chính:</p>
                  <p>Ý kiến chỉ đạo không vượt quá 12.000 từ. Phân phối rộng rãi đủ các đối tác Chủ trì phụ trách thầu hoặc Phối hợp thực hiện.</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ======================= DETAILED INTERACTIVE DOCUMENT PREVIEW MODAL ======================= */}
      {isDocViewerOpen && viewerProject && (
        <div id="doc-viewer-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs animate-fade-in p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full flex flex-col md:flex-row h-[85vh] overflow-hidden">

            {/* Sidebar list inside modal */}
            <div className="w-full md:w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0 border-r border-slate-800">
              <div className="p-4 border-b border-slate-800">
                <h4 className="text-xs font-black uppercase tracking-wider text-sky-400">Tài Liệu Của Hồ Sơ</h4>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Dự án: {viewerProject.id}</p>
              </div>
              <div className="flex-1 p-2 space-y-1 overflow-y-auto">
                <button
                  onClick={() => setViewerFileName(viewerProject.fileName)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${viewerFileName === viewerProject.fileName
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{viewerProject.fileName}</span>
                </button>
                <button
                  onClick={() => setViewerFileName("DinhKe_BieuMau_01.pdf")}
                  className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${viewerFileName === "DinhKe_BieuMau_01.pdf"
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">DinhKe_BieuMau_01.pdf</span>
                </button>
              </div>
              <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 font-mono text-center">
                MÃ HÓA SSL AN TOÀN TRUY CẬP
              </div>
            </div>

            {/* Document display pane */}
            <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
              <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                    {viewerFileName === "DinhKe_BieuMau_01.pdf" ? "BIỂU MẪU DỰ ÁN ĐẦU TƯ LIÊN QUAN" : "TỜ TRÌNH PHÊ DUYỆT THẦU DỰ ÁN CHI TIẾT"}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{viewerFileName}</p>
                </div>
                <button
                  onClick={() => setIsDocViewerOpen(false)}
                  className="p-1 px-2 text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-200 transition cursor-pointer"
                >
                  Đóng [✕]
                </button>
              </div>

              {/* Simulated Paper Sheets inside modal */}
              <div className="flex-1 p-6 overflow-y-auto flex justify-center bg-slate-100">
                <div className="bg-white border border-slate-350 shadow-md w-full max-w-xl p-8 rounded font-sans leading-relaxed text-slate-800 relative select-none">
                  <div className="absolute top-2 right-4 font-mono text-[9px] text-slate-400">PREVIEWING IN-APP VIEW</div>

                  {viewerFileName === "DinhKe_BieuMau_01.pdf" ? (
                    <div className="space-y-4 text-xs">
                      <div className="text-center font-bold text-slate-900 border-b pb-2">
                        PHÒNG BAN QUẢN LÝ DỰ ÁN ĐẦU TƯ THẦU
                        <p className="text-[10px] font-normal tracking-tight italic">Biểu mẫu phụ lục kỹ thuật 01</p>
                      </div>
                      <p><strong>Ngày phát hành:</strong> {viewerProject.projectDate}</p>
                      <p><strong>Phân loại mức độ:</strong> {viewerProject.urgency.toUpperCase()}</p>
                      <p className="font-semibold text-slate-800 underline">NỘI DUNG BIỂU MẪU CHUẨN:</p>
                      <p className="indent-4 text-justify">Biểu mẫu quy định các định mức kinh tế kỹ thuật xây dựng công trình, giải ngân dòng vốn đầu tư thầu theo chu kỳ quý 1 năm 2026. Mọi hồ sơ liên kết gửi đính kèm phải tuân thủ nghiêm ngặt theo thông tư chính phủ.</p>
                      <p className="indent-4 text-justify">Yêu cầu văn phòng chuyên môn duyệt kỹ tọa độ dấu đóng, thời gian ghi nhận và kiểm đếm đầy đủ số trang pháp lý đính kèm phía sau trước khi tiến hành ký chỉ đạo.</p>
                      <div className="pt-24 flex justify-end">
                        <div className="text-center w-36">
                          <p className="font-bold uppercase text-slate-400 text-[10px]">TỔ CHỨC THẨM ĐỊNH</p>
                          <p className="h-6" />
                          <p className="font-bold text-slate-500 font-mono">Ban Pháp Chế</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 text-xs">
                      <div className="text-center font-bold text-slate-950 uppercase border-b pb-2">
                        CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                        <p className="text-[10px] lowercase font-normal italic tracking-normal md:tracking-wider">Độc lập - Tự do - Hạnh phúc</p>
                      </div>
                      <div className="border-b pb-2 space-y-1">
                        <p className="font-bold text-slate-900">DỰ ÁN: {viewerProject.name}</p>
                        <p className="text-slate-600">Đơn vị gửi: {viewerProject.sender}</p>
                        <p className="text-slate-600">Người ký hồ sơ gốc: {viewerProject.signer}</p>
                      </div>
                      <p className="font-semibold text-slate-800 underline">MÔ TẢ BIÊN KHẢO TÓM TẮT:</p>
                      <p className="leading-relaxed text-justify indent-4">{viewerProject.description}</p>
                      <p className="leading-relaxed text-justify indent-4">Căn cứ theo đề văn biểu mẫu công ty ngày {viewerProject.projectDate}, đại diện ban pháp chế thẩm định và lập kế hoạch phối hợp liên ngành. Ban Giám đốc phê chuẩn tiếp nhận hồ sơ số {String(viewerProject.stt).padStart(2, '0')} lưu trữ tại tệp tài liệu {viewerProject.fileName}.</p>
                      <p className="leading-relaxed text-justify indent-4">Quý chuyên viên phụ trách Kế hoạch thầu & Tài chính doanh nghiệp lưu ý hoàn tất việc kiểm định chất lượng phụ lục thầu trước hạn chót khôi phục.</p>
                      <div className="pt-24 flex justify-between">
                        <div className="text-center">
                          <p className="font-bold uppercase text-slate-400 text-[10px]">Người Gửi Hồ Sơ</p>
                          <p className="h-6" />
                          <p className="font-bold text-slate-600 font-mono">{viewerProject.signer}</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold uppercase text-slate-400 text-[10px]">Đã Thẩm Định</p>
                          <p className="h-6" />
                          <p className="font-bold text-indigo-600 font-sans">VĂN PHÒNG CHỦ TRÌ</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-end gap-3.5">
                <button
                  onClick={() => setIsDocViewerOpen(false)}
                  className="px-5 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-all shadow-sm cursor-pointer"
                >
                  Xác nhận đã xem xong
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
