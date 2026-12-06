import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { PageHeader } from '@/components/common/PageHeader';
import { PageLoader } from '@/components/common/PageLoader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/errors';
import {
  changeAdminPassword,
  fetchAdminProfile,
  updateAdminProfile,
} from '@/services/profile.service';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(255),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
      .string()
      .min(10, 'New password must be at least 10 characters.')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
        'Must include uppercase, lowercase, and a number.',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

function FormFeedback({ error, notice }: { error: string; notice: string }) {
  return (
    <>
      {error ? <ErrorMessage message={error} /> : null}
      {notice ? (
        <div className="rounded-md border border-brand-green/30 bg-brand-green/10 px-4 py-3 text-sm text-brand-green-dark">
          {notice}
        </div>
      ) : null}
    </>
  );
}

export function SettingsPage() {
  const { setAdminUser } = useAuth();
  const queryClient = useQueryClient();
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: fetchAdminProfile,
  });

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '' },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({ name: profile.name, email: profile.email });
    }
  }, [profile, profileForm]);

  const profileMutation = useMutation({
    mutationFn: (values: ProfileValues) => updateAdminProfile(values),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin-profile'], updated);
      setAdminUser(updated);
      setProfileError('');
      setProfileNotice('Profile updated successfully.');
    },
    onError: (err) => {
      setProfileNotice('');
      setProfileError(getErrorMessage(err, 'Unable to update profile.'));
    },
  });

  const passwordMutation = useMutation({
    mutationFn: (values: PasswordValues) =>
      changeAdminPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: () => {
      passwordForm.reset();
      setPasswordError('');
      setPasswordNotice('Password updated. Other sessions have been revoked.');
    },
    onError: (err) => {
      setPasswordNotice('');
      setPasswordError(getErrorMessage(err, 'Unable to update password.'));
    },
  });

  if (isLoading) {
    return <PageLoader label="Loading settings..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Settings"
        description="Manage your administrator account details and password security."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit((values) => {
                setProfileNotice('');
                setProfileError('');
                profileMutation.mutate(values);
              })}
              className="space-y-4"
            >
              <FormFeedback error={profileError} notice={profileNotice} />

              <div className="space-y-1.5">
                <Label htmlFor="settings-name">Full Name</Label>
                <Input id="settings-name" {...profileForm.register('name')} />
                {profileForm.formState.errors.name ? (
                  <p className="text-xs text-red-700">
                    {profileForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="settings-email">Email Address</Label>
                <Input
                  id="settings-email"
                  type="email"
                  {...profileForm.register('email')}
                />
                {profileForm.formState.errors.email ? (
                  <p className="text-xs text-red-700">
                    {profileForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" disabled={profileMutation.isPending}>
                {profileMutation.isPending ? (
                  <LoadingSpinner label="Saving..." />
                ) : (
                  'Update Profile'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit((values) => {
                setPasswordNotice('');
                setPasswordError('');
                passwordMutation.mutate(values);
              })}
              className="space-y-4"
            >
              <FormFeedback error={passwordError} notice={passwordNotice} />

              <div className="space-y-1.5">
                <Label htmlFor="current-password">Current Password</Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  {...passwordForm.register('currentPassword')}
                />
                {passwordForm.formState.errors.currentPassword ? (
                  <p className="text-xs text-red-700">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register('newPassword')}
                />
                {passwordForm.formState.errors.newPassword ? (
                  <p className="text-xs text-red-700">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register('confirmPassword')}
                />
                {passwordForm.formState.errors.confirmPassword ? (
                  <p className="text-xs text-red-700">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" disabled={passwordMutation.isPending}>
                {passwordMutation.isPending ? (
                  <LoadingSpinner label="Updating..." />
                ) : (
                  'Change Password'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
