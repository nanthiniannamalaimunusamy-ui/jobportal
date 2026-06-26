import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';

export default function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      avatarUrl: '',
      profile: { headline: '', bio: '', location: '' }
    }
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        avatarUrl: user.avatarUrl || '',
        profile: {
          headline: user.profile?.headline || '',
          bio: user.profile?.bio || '',
          location: user.profile?.location || ''
        }
      });
    }
  }, [user, reset]);

  const mutation = useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: async (response) => {
      toast.success(response.message);
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || 'Unable to update profile');
    }
  });

  const onSubmit = async (values) => {
    setServerError('');
    await mutation.mutateAsync(values);
  };

  return (
    <DashboardLayout>
      <Card>
        <h1 className="text-2xl font-semibold text-white">Profile</h1>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="First name" {...register('firstName')} />
            <Input label="Last name" {...register('lastName')} />
          </div>
          <Input label="Phone" {...register('phone')} />
          <Input label="Avatar URL" {...register('avatarUrl')} />
          <Input label="Headline" {...register('profile.headline')} />
          <Input label="Location" {...register('profile.location')} />
          <label className="block space-y-2 text-sm text-slate-200">
            <span className="font-medium text-slate-200">Bio</span>
            <textarea className="min-h-32 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20" {...register('profile.bio')} />
          </label>
          {serverError && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>}
          <Button type="submit" disabled={isSubmitting || mutation.isPending}>
            {isSubmitting || mutation.isPending ? 'Saving...' : 'Save profile'}
          </Button>
        </form>
      </Card>
    </DashboardLayout>
  );
}
