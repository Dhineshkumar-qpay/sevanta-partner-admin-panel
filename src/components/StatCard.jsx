import React from 'react';

export default function StatCard({
  title,
  value,
  growth,
  trend = 'up',
  comparison = 'vs last week',
  icon: Icon,
  accentColor = 'blue',
  highlighted = false,
  onClick,
}) {
  const isPositive = trend === 'up';

  const iconStyle = highlighted
    ? 'bg-[#38479F] text-white shadow-xs'
    : accentColor === 'orange'
    ? 'bg-[#F16E1C]/10 text-[#F16E1C]'
    : accentColor === 'success'
    ? 'bg-emerald-50 text-emerald-600'
    : accentColor === 'warning'
    ? 'bg-amber-50 text-amber-600'
    : accentColor === 'danger'
    ? 'bg-red-50 text-red-600'
    : 'bg-[#F4F6FA] text-[#525866]';

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${
        highlighted
          ? 'bg-gradient-to-br from-[#EEF2FF] via-[#F4F6FF] to-[#FFF4EC] border-[#DCE2F5]'
          : 'bg-white border-[#EAECEF] hover:border-[#D5DAE5]'
      } ${onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#525866] truncate">{title}</p>
        {Icon && (
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconStyle}`}
          >
            <Icon className="w-4 h-4" strokeWidth={1.9} />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="text-2xl font-bold text-[#15192C] font-display tracking-tight tabular-nums leading-none">
          {value}
        </p>

        {growth !== undefined && (
          <div className="text-right leading-tight">
            <p
              className={`text-[11px] font-bold tabular-nums ${
                isPositive ? 'text-[#16A36A]' : 'text-[#DC4C4C]'
              }`}
            >
              {isPositive ? '+' : ''}
              {growth}
            </p>
            <p className="text-[10px] text-[#94A3B8]">{comparison}</p>
          </div>
        )}
      </div>
    </div>
  );
}
