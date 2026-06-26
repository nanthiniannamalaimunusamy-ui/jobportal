import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: params.get('email') || '', token: params.get('token') || '' }
  });

  const mutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: (response) => {
      toast.success(response.message);
      navigate('/login');
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || 'Unable to reset password');
    }
  });

  const onSubmit = async (values) => {
    setServerError('');
    await mutation.mutateAsync(values);
  };

  return (
    <AuthLayout
      eyebrow="Set new password"
      title="Complete the reset with a single secure request."
      description="The reset token is validated on the server, and the password hash is rotated before the next login."
    >
      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white">Reset password</h2>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Email" type="email" {...register('email', { required: 'Email is required' })} error={errors.email?.message} />
          <Input label="Reset token" {...register('token', { required: 'Reset token is required' })} error={errors.token?.message} />
          <Input label="New password" type="password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Password must be at least 8 characters' } })} error={errors.password?.message} />
          {serverError && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting || mutation.isPending}>
            Update password
          </Button>
        </form>
        <p className="mt-6 text-sm text-slate-400">
          Back to <Link to="/login" className="font-medium text-white hover:underline">sign in</Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
