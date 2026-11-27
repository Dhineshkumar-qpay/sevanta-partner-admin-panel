import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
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

  const sizeClass =
    size === 'sm'
      ? 'max-w-md'
      : size === 'lg'
      ? 'max-w-2xl'
      : size === 'xl'
      ? 'max-w-4xl'
      : 'max-w-lg';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20243A]/45 backdrop-blur-[2px] animate-fadeIn">
      <div
        className={`w-full ${sizeClass} bg-white border border-[#E8EAF1] rounded-xl shadow-[0_20px_50px_rgba(32,36,58,0.18)] overflow-hidden flex flex-col max-h-[90vh] animate-scaleIn`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E8EAF1]">
          <div>
            <h3 className="text-base font-semibold text-[#20243A] font-display">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#777D91]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#20243A] hover:bg-[#F7F8FC] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-[#E8EAF1] bg-[#F7F8FC]/60 flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
