import React from 'react';

const STATUS_STYLES = {
  // Success / Positive
  delivered: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  approved: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  verified: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  active: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  online: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  paid: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  completed: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  resolved: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  sent: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  enabled: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',

  // Primary / In Progress
  'out for delivery': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  'order picked up': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  'picked up': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  'partner accepted': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  'partner assigned': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  'reached pickup': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  processing: 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  'in progress': 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  open: 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',
  scheduled: 'bg-[#38479F]/10 text-[#38479F] border-[#38479F]/20',

  // Warning / Pending
  pending: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/25',
  requested: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/25',
  'order placed': 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/25',
  'pickup pending': 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/25',
  delayed: 'bg-[#F16E1C]/12 text-[#D95E12] border-[#F16E1C]/25',
  medium: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/25',
  'under review': 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/25',
  'return initiated': 'bg-[#F16E1C]/12 text-[#D95E12] border-[#F16E1C]/25',

  // Danger / Negative
  failed: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  'failed delivery': 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  cancelled: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  rejected: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  'partner rejected': 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  suspended: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  blocked: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  high: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',
  urgent: 'bg-[#DC4C4C]/10 text-[#DC4C4C] border-[#DC4C4C]/20',

  // Neutral / Offline
  offline: 'bg-[#777D91]/10 text-[#777D91] border-[#777D91]/20',
  inactive: 'bg-[#777D91]/10 text-[#777D91] border-[#777D91]/20',
  disabled: 'bg-[#777D91]/10 text-[#777D91] border-[#777D91]/20',
  low: 'bg-[#777D91]/10 text-[#777D91] border-[#777D91]/20',
  closed: 'bg-[#777D91]/10 text-[#777D91] border-[#777D91]/20',
};

const DOT_COLORS = {
  online: 'bg-[#16A36A]',
  active: 'bg-[#16A36A]',
  delivered: 'bg-[#16A36A]',
  paid: 'bg-[#16A36A]',
  offline: 'bg-[#777D91]',
  delayed: 'bg-[#F16E1C]',
  pending: 'bg-[#E7A23B]',
  failed: 'bg-[#DC4C4C]',
  cancelled: 'bg-[#DC4C4C]',
};

export default function StatusBadge({ status, showDot = false, className = '' }) {
  const normalized = String(status || '').trim().toLowerCase();
  const style =
    STATUS_STYLES[normalized] || 'bg-[#777D91]/10 text-[#777D91] border-[#777D91]/20';
  const dotColor = DOT_COLORS[normalized];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor || 'bg-current'}`} />
      )}
      {status}
    </span>
  );
}
