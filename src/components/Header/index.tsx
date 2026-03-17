import React from 'react';

export const Header = () => (
  <header className="w-full flex items-center justify-between p-4 px-8 border-b border-[#30363D] bg-[#161B22] flex-shrink-0">
    <div className="flex items-center gap-3">
      <img src="assets/favicon.png" alt="Logo" className="w-6 h-6" />
      <h1 className="text-lg font-semibold text-white">VoxScan</h1>
    </div>
  </header>
);
