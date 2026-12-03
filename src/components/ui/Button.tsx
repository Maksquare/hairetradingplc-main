import React from 'react';
import Link from 'next/link';
import { SpinnerIcon } from '@/components/icons/AppIcons';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  href?: string;
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  href,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    'group inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.985] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 select-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 min-h-[36px]',
    md: 'text-sm px-5 py-2.5 gap-2 min-h-[44px]',
    lg: 'text-base px-6 py-3.5 gap-2.5 min-h-[48px]',
  };

  const variantClasses = {
    primary:
      'bg-[#0B2149] text-[#F8FAFC] hover:bg-[#14356B] active:bg-[#071633] shadow-sm hover:shadow-md focus-visible:outline-[#2563EB]',
    accent:
      'bg-[#FBB040] text-[#0B2149] hover:bg-[#F59E0B] active:bg-[#D97706] font-semibold shadow-sm hover:shadow-md focus-visible:outline-[#FBB040]',
    outline:
      'border border-[#CBD5E1] bg-transparent text-[#0B2149] hover:bg-[#EEF4FF] hover:border-[#2563EB] focus-visible:outline-[#2563EB]',
    ghost:
      'bg-transparent text-[#0F172A] hover:bg-[#EEF4FF] focus-visible:outline-[#2563EB]',
    danger:
      'bg-red-700 text-white hover:bg-red-800 active:bg-red-900 focus-visible:outline-red-700',
  };

  const combined = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={combined}>
        {isLoading && <SpinnerIcon className="w-4 h-4" />}
        {!isLoading && icon && <span className="inline-flex items-center">{icon}</span>}
        <span>{children}</span>
      </Link>
    );
  }

  return (
    <button className={combined} disabled={disabled || isLoading} {...props}>
      {isLoading && <SpinnerIcon className="w-4 h-4" />}
      {!isLoading && icon && <span className="inline-flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}

