import React from 'react';

export default function SevantaLogo({ collapsed = false, light = false }) {
  if (collapsed) {
    return (
      <div className="flex items-center justify-center select-none">
        <div className="w-9 h-9 rounded-lg bg-[#F7F8FC] border border-[#E8EAF1] flex items-center justify-center p-1.5 shrink-0">
          <img
            src="/app_logo.png"
            alt="Sevanta"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  if (light) {
    return (
      <div className="inline-flex items-center gap-3 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-xl shadow-md border border-white/20 select-none">
        <img
          src="/splash_logo.png"
          alt="Sevanta — At your Service... Always..."
          className="h-9 w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src="/splash_logo.png"
        alt="Sevanta — At your Service... Always..."
        className="h-9 w-auto object-contain"
      />
    </div>
  );
}
