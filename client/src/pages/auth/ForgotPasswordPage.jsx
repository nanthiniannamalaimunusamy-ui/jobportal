import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const mutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (response) => {
      toast.success(response.message);
      setSuccessMessage('If the email exists, a reset link has been sent.');
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || 'Unable to request reset email');
    }
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSuccessMessage('');
    await mutation.mutateAsync(values);
  };

  return (
    <AuthLayout
      eyebrow="Password recovery"
      title="Reset access without exposing the session layer."
      description="Secure reset flow with tokenized email delivery and HTTP-only cookie sessions."
    >
      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white">Forgot password</h2>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Email" type="email" {...register('email', { required: 'Email is required' })} error={errors.email?.message} />
          {serverError && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>}
          {successMessage && <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{successMessage}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting || mutation.isPending}>
            Send reset link
          </Button>
        </form>
        <p className="mt-6 text-sm text-slate-400">
          Back to <Link to="/login" className="font-medium text-white hover:underline">sign in</Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
