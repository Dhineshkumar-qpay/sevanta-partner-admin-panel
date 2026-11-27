import React from 'react';

export default function ChartCard({
  title,
  subtitle,
  action,
  children,
  className = '',
}) {
  return (
    <div
      className={`bg-white border border-[#EAECEF] rounded-2xl p-5 flex flex-col ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-[#15192C] font-display">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="flex-1 min-h-[220px] w-full">{children}</div>
    </div>
  );
}
