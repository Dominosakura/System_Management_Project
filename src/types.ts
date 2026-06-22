/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UrgencyType = 'Thường' | 'Bình thường' | 'Khẩn cấp';

export interface Project {
  stt: number;
  id: string; // e.g. DA-001
  name: string;
  sender: string; // Công ty gửi
  projectType: string; // Loại dự án
  urgency: UrgencyType;
  dateTime: string;
  fileName: string;
  signer: string; // Người ký
  pages: number;
  receivedDate: string; // Ngày đến
  projectDate: string; // Ngày dự án
  description: string;
  status: 'Chờ tiếp nhận' | 'Đã tiếp nhận' | 'Đang xử lý' | 'Đã chuyển' | 'Trả lại';
  receivedNumber?: string; // Số dự án combobox value
  processDeadline?: string; // Hạn xử lý
  stampPosition?: { x: number; y: number }; // Percentage position on the PDF preview
  stampConfirmed?: boolean;
  transferredOpinion?: string;
  assignedLead?: string[]; // IDs or names of employees
  assignedCoop?: string[];
  assignedView?: string[];
}

export interface Employee {
  id: string;
  name: string;
  role: string;
}

export type ActiveTab = 'home' | 'executive-dashboard' | 'received-projects';
