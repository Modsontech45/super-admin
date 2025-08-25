import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export const Header: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => {
  const { user } = useAuth();

  return (
    <div className="bg-background border-b border-border px-4 lg:px-6 py-4 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0 ml-12 lg:ml-0">
          <h1 className="text-xl lg:text-2xl font-bold text-foreground truncate">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-1 truncate">{subtitle}</p>}
        </div>
        <div className="flex items-center space-x-2 lg:space-x-4">
          <ThemeToggle />
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-foreground">
              {user?.name || user?.email}
            </p>
            <p className="text-xs text-muted-foreground">Super Administrator</p>
          </div>
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-white">
              {user?.name?.charAt(0) || user?.email?.charAt(0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};