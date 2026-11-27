import React from 'react';
import { Calendar } from 'lucide-react';

const PRESET_RANGES = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'all', label: 'All Time' },
];

export default function DateRangeFilter({ value = '30d', onChange, className = '' }) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Calendar className="w-4 h-4 text-[#777D91] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Date range filter"
        className="appearance-none bg-[#F8FAFC] hover:bg-white border border-[#E5E8F0] rounded-xl pl-9 pr-7 py-2 text-sm font-medium text-[#15192C] focus:outline-none focus:bg-white focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10 cursor-pointer transition-all"
      >
        {PRESET_RANGES.map((range) => (
          <option key={range.value} value={range.value}>
            {range.label}
          </option>
        ))}
      </select>
    </div>
  );
}
