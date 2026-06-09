'use client';

import { useTheme } from 'next-themes';
import { useAuthStore } from '@/stores/auth-store';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from '@/components/ui/avatar';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSeparator,
} from '@/components/ui/dropdown-menu';
import { Menu, Sun, Moon, LogOut, User, Settings } from 'lucide-react';
import Link from 'next/link';

interface DashboardHeaderProps {
  onMenuToggle: () => void;
}

export function DashboardHeader({ onMenuToggle }: DashboardHeaderProps) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();
  const { logout } = useAuth();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white/80 px-4 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80 sm:px-6">
      <button
        onClick={onMenuToggle}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden dark:hover:bg-gray-800"
        aria-label="Toggle menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1" />

      <button
        onClick={toggleTheme}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? (
          <Sun className="h-5 w-5" />
        ) : (
          <Moon className="h-5 w-5" />
        )}
      </button>

      <Dropdown>
        <DropdownTrigger className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800">
          <Avatar fallback={user?.name || 'U'} size="sm" />
        </DropdownTrigger>
        <DropdownMenu align="right">
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {user?.name || 'User'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {user?.email || ''}
            </p>
          </div>
          <DropdownSeparator />
          <Link href="/dashboard/profile">
            <DropdownItem>
              <User className="h-4 w-4" />
              Profile
            </DropdownItem>
          </Link>
          <Link href="/dashboard/settings">
            <DropdownItem>
              <Settings className="h-4 w-4" />
              Settings
            </DropdownItem>
          </Link>
          <DropdownSeparator />
          <DropdownItem variant="danger" onClick={() => logout()}>
            <LogOut className="h-4 w-4" />
            Logout
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </header>
  );
}
