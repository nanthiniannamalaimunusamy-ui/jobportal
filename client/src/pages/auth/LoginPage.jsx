import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success(response.message);
      navigate('/dashboard');
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || 'Unable to sign in');
    }
  });

  const onSubmit = async (values) => {
    setServerError('');
    await loginMutation.mutateAsync(values);
  };

  return (
    <AuthLayout
      eyebrow="Secure access"
      title="Hire, apply, and manage jobs from one trusted portal."
      description="A production-ready authentication layer with verified email flows, protected routes, refresh tokens, and role-aware sessions."
    >
      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white">Sign in</h2>
        <p className="mt-2 text-sm text-slate-400">Access your personalized dashboard.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Email" type="email" placeholder="you@example.com" {...register('email', { required: 'Email is required' })} error={errors.email?.message} />
          <Input label="Password" type="password" placeholder="Your password" {...register('password', { required: 'Password is required' })} error={errors.password?.message} />
          {serverError && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting || loginMutation.isPending}>
            {isSubmitting || loginMutation.isPending ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
        <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
          <Link to="/forgot-password" className="hover:text-white">
            Forgot password?
          </Link>
          <Link to="/register" className="hover:text-white">
            Create account
          </Link>
        </div>
      </Card>
    </AuthLayout>
  );
}
