import React from 'react';

export default function LoadingState({ rows = 5 }) {
  return (
    <div className="bg-white border border-[#E8EAF1] rounded-xl p-5 space-y-3 animate-pulse">
      <div className="h-4 bg-[#E8EAF1] rounded w-1/4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-2 border-t border-[#F1F2F7]">
          <div className="w-8 h-8 rounded-full bg-[#E8EAF1]" />
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-[#E8EAF1] rounded w-1/3" />
            <div className="h-2.5 bg-[#F1F2F7] rounded w-1/2" />
          </div>
          <div className="h-5 w-16 bg-[#E8EAF1] rounded-full" />
        </div>
      ))}
    </div>
  );
}
