'use client';

import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { Sun, Moon, Monitor, Save } from 'lucide-react';
import { useState, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';

const languages = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'zh', label: 'Chinese' },
];

const themeOptions = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

const notificationSettings = [
  { id: 'email_notifications', label: 'Email notifications', description: 'Receive email updates about your account' },
  { id: 'push_notifications', label: 'Push notifications', description: 'Receive push notifications in browser' },
  { id: 'order_updates', label: 'Order updates', description: 'Get notified when orders are updated' },
  { id: 'security_alerts', label: 'Security alerts', description: 'Get alerts about suspicious activity' },
  { id: 'weekly_report', label: 'Weekly report', description: 'Receive weekly performance report' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    email_notifications: true,
    push_notifications: false,
    order_updates: true,
    security_alerts: true,
    weekly_report: false,
  });
  const [language, setLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.language) setLanguage(parsed.language);
      } catch {}
    }
  }, []);

  const toggleNotification = useCallback((id: string) => {
    setNotifications((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleSave = useCallback(async () => {
    setIsLoading(true);
    setSuccess(false);
    try {
      localStorage.setItem(
        'user_settings',
        JSON.stringify({ notifications, language })
      );
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      // handle error
    } finally {
      setIsLoading(false);
    }
  }, [notifications, language]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your preferences
        </p>
      </div>

      {success && (
        <Alert variant="success" onClose={() => setSuccess(false)}>
          Settings saved successfully.
        </Alert>
      )}

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Theme</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isActive = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all',
                    isActive
                      ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-950'
                      : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-5 w-5',
                      isActive
                        ? 'text-brand-600 dark:text-brand-400'
                        : 'text-gray-400'
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm font-medium',
                      isActive
                        ? 'text-brand-700 dark:text-brand-300'
                        : 'text-gray-600 dark:text-gray-400'
                    )}
                  >
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Notification Preferences
          </h3>
        </CardHeader>
        <CardContent className="space-y-4">
          {notificationSettings.map((setting) => (
            <div
              key={setting.id}
              className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700"
            >
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {setting.label}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {setting.description}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifications[setting.id]}
                onClick={() => toggleNotification(setting.id)}
                className={cn(
                  'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2',
                  notifications[setting.id]
                    ? 'bg-brand-600 dark:bg-brand-500'
                    : 'bg-gray-200 dark:bg-gray-700'
                )}
              >
                <span
                  className={cn(
                    'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition-transform',
                    notifications[setting.id] ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Language</h3>
        </CardHeader>
        <CardContent>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          >
            {languages.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isLoading}>
          {!isLoading && <Save className="mr-2 h-4 w-4" />}
          Save settings
        </Button>
      </div>
    </div>
  );
}
