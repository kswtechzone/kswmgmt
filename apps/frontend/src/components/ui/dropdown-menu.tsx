'use client';

import { useState, useRef, useEffect, createContext, useContext, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface DropdownContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdown() {
  const context = useContext(DropdownContext);
  if (!context) throw new Error('Dropdown components must be used within <Dropdown>');
  return context;
}

interface DropdownProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function Dropdown({ children, defaultOpen = false }: DropdownProps) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={ref} className="relative inline-block">
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

interface DropdownTriggerProps extends HTMLAttributes<HTMLButtonElement> {}

export function DropdownTrigger({ className, children, ...props }: DropdownTriggerProps) {
  const { open, setOpen } = useDropdown();
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className={cn('inline-flex items-center', className)}
      aria-expanded={open}
      aria-haspopup="true"
      {...props}
    >
      {children}
    </button>
  );
}

interface DropdownMenuProps extends HTMLAttributes<HTMLDivElement> {
  align?: 'left' | 'right';
}

export function DropdownMenu({ className, align = 'right', children, ...props }: DropdownMenuProps) {
  const { open } = useDropdown();

  if (!open) return null;

  return (
    <div
      className={cn(
        'absolute z-50 mt-1 min-w-[12rem] rounded-lg border border-gray-200 bg-white p-1 shadow-lg animate-scale-in dark:border-gray-700 dark:bg-gray-800',
        align === 'right' ? 'right-0' : 'left-0',
        className
      )}
      role="menu"
      {...props}
    >
      {children}
    </div>
  );
}

interface DropdownItemProps extends HTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'danger';
}

export function DropdownItem({ className, variant = 'default', children, ...props }: DropdownItemProps) {
  const { setOpen } = useDropdown();
  return (
    <button
      type="button"
      role="menuitem"
      onClick={(e) => {
        setOpen(false);
        props.onClick?.(e);
      }}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
        variant === 'default' && 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700',
        variant === 'danger' && 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function DropdownSeparator() {
  return <div className="my-1 border-t border-gray-200 dark:border-gray-700" />;
}
