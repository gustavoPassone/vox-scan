import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo = ({ className = "w-6 h-6" }: LogoProps) => {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      className={className}
    >
      <rect x="2" y="2" width="9" height="9" rx="1.5" fill="var(--color-primary)" />
      <rect x="13" y="2" width="9" height="9" rx="1.5" fill="var(--color-primary)" />
      <rect x="2" y="13" width="9" height="9" rx="1.5" fill="var(--color-primary)" />
      <rect x="13" y="13" width="9" height="9" rx="1.5" fill="var(--color-primary)" />
    </svg>
  );
};
