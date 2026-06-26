import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({ defaultValues: { role: 'candidate' } });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (response, values) => {
      toast.success(response.message);
      navigate(`/verify-email?email=${encodeURIComponent(values.email)}`);
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || 'Unable to create account');
    }
  });

  const onSubmit = async (values) => {
    setServerError('');
    await registerMutation.mutateAsync(values);
  };

  return (
    <AuthLayout
      eyebrow="Create account"
      title="Build a job portal session that is secure from the first request."
      description="Candidates and employers get separate roles, verified accounts, and cookie-backed authentication from day one."
    >
      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white">Register</h2>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First name" {...register('firstName', { required: 'First name is required' })} error={errors.firstName?.message} />
            <Input label="Last name" {...register('lastName', { required: 'Last name is required' })} error={errors.lastName?.message} />
          </div>
          <Input label="Email" type="email" placeholder="you@example.com" {...register('email', { required: 'Email is required' })} error={errors.email?.message} />
          <Input label="Password" type="password" placeholder="Minimum 8 characters" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Password must be at least 8 characters' } })} error={errors.password?.message} />
          <label className="block space-y-2 text-sm text-slate-200">
            <span className="font-medium text-slate-200">Role</span>
            <select className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20" {...register('role')}>
              <option value="candidate">Candidate</option>
              <option value="employer">Employer</option>
            </select>
          </label>
          {serverError && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting || registerMutation.isPending}>
            {isSubmitting || registerMutation.isPending ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
        <p className="mt-6 text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-white hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
