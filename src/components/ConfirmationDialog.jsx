import React from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
}) {
  const iconConfig =
    variant === 'success'
      ? {
          icon: CheckCircle2,
          bg: 'bg-[#16A36A]/10 text-[#16A36A]',
          btn: 'bg-[#16A36A] hover:bg-[#128A59] text-white',
        }
      : variant === 'warning' || variant === 'primary'
      ? {
          icon: Info,
          bg: 'bg-[#38479F]/10 text-[#38479F]',
          btn: 'bg-[#38479F] hover:bg-[#2E3B87] text-white',
        }
      : {
          icon: AlertTriangle,
          bg: 'bg-[#DC4C4C]/10 text-[#DC4C4C]',
          btn: 'bg-[#DC4C4C] hover:bg-[#C13B3B] text-white',
        };

  const Icon = iconConfig.icon;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#777D91] bg-white border border-[#E8EAF1] rounded-lg hover:bg-[#F7F8FC] hover:text-[#20243A] transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${iconConfig.btn}`}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconConfig.bg}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#777D91] leading-relaxed pt-1">{message}</p>
      </div>
    </Modal>
  );
}
