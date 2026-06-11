import React from 'react';
import { cn } from '@/lib/utils';

export const Card = ({ children, className, ...props }: any) => (
  <div className={cn('bg-card text-card-foreground rounded-lg border border-border shadow-sm p-6', className)} {...props}>
    {children}
  </div>
);

export const Button = ({ children, variant = 'primary', className, ...props }: any) => {
  const variants: any = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  return (
    <button className={cn('px-4 py-2 rounded-md font-medium transition-all active:scale-95 disabled:opacity-50', variants[variant], className)} {...props}>
      {children}
    </button>
  );
};

export const Badge = ({ children, variant = 'default', className }: any) => {
  const variants: any = {
    default: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
    success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    critical: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  };
  return (
    <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', variants[variant], className)}>
      {children}
    </span>
  );
};
