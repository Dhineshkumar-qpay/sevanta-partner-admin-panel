import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  className = '',
}) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      {label && (
        <span className="text-xs font-medium text-[#777D91] mr-2 whitespace-nowrap">
          {label}:
        </span>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none bg-[#F8FAFC] hover:bg-white border border-[#E5E8F0] rounded-xl pl-3 pr-8 py-2 text-sm text-[#15192C] font-medium focus:outline-none focus:bg-white focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10 cursor-pointer transition-all"
        >
          {options.map((opt) => {
            const val = typeof opt === 'string' ? opt : opt.value;
            const lbl = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={val} value={val}>
                {lbl}
              </option>
            );
          })}
        </select>
        <ChevronDown className="w-4 h-4 text-[#777D91] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );
}
