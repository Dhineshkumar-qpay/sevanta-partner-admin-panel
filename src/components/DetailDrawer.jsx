import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function DetailDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 'max-w-xl',
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#20243A]/40 backdrop-blur-[2px] animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative z-10 w-full ${width} bg-white h-full border-l border-[#E8EAF1] shadow-[0_20px_60px_rgba(32,36,58,0.2)] flex flex-col animate-slideInRight`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E8EAF1]">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[#20243A] font-display truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#777D91] truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#20243A] hover:bg-[#F7F8FC] transition-colors shrink-0"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-[#E8EAF1] bg-[#F7F8FC]/60 flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
