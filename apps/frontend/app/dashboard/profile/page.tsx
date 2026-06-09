'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Alert } from '@/components/ui/alert';
import { Camera, Save } from 'lucide-react';
import { useState, useCallback } from 'react';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
});

type ProfileInput = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
    },
  });

  const onSubmit = useCallback(
    async (data: ProfileInput) => {
      setIsLoading(true);
      setSuccess(false);
      try {
        setUser({ ...user!, name: data.name, email: data.email });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } catch {
        // handle error
      } finally {
        setIsLoading(false);
      }
    },
    [user, setUser]
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your personal information
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative">
              <Avatar fallback={user?.name || 'U'} size="xl" />
              <button
                type="button"
                className="absolute -bottom-1 -right-1 rounded-full bg-brand-600 p-1.5 text-white shadow-lg hover:bg-brand-700"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">{user?.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 capitalize">Role: {user?.role || 'User'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
        </CardHeader>
        <CardContent>
          {success && (
            <Alert variant="success" className="mb-6">
              Profile updated successfully.
            </Alert>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <Input
              id="name"
              label="Full name"
              type="text"
              error={form.formState.errors.name?.message}
              {...form.register('name')}
            />

            <Input
              id="email"
              label="Email address"
              type="email"
              error={form.formState.errors.email?.message}
              {...form.register('email')}
            />

            <Input
              id="phone"
              label="Phone number"
              type="tel"
              placeholder="+1 (555) 000-0000"
              error={form.formState.errors.phone?.message}
              {...form.register('phone')}
            />

            <Button type="submit" isLoading={isLoading}>
              {!isLoading && <Save className="mr-2 h-4 w-4" />}
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
