import React from 'react';
import { Logo } from '../Logo';
import { strings } from '../../utils/strings';

export const Header = () => (
  <header 
    className="w-full flex items-center justify-between p-4 px-8 border-b flex-shrink-0 bg-[var(--bg-secondary)] border-[var(--border-primary)]"
  >
    <div className="flex items-center gap-3">
      <Logo className="w-6 h-6" />
      <h1 className="text-lg font-semibold tracking-wide text-[var(--text-primary)]">
        {strings.header.title}
      </h1>
    </div>
  </header>
);
