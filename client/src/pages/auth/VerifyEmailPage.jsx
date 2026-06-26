import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const email = params.get('email') || '';
  const token = params.get('token') || '';

  const verifyMutation = useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: (response) => {
      toast.success(response.message);
      navigate('/login');
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || 'Unable to verify email');
    }
  });

  useEffect(() => {
    if (email && token) {
      verifyMutation.mutate({ email, token });
    }
  }, [email, token]);

  return (
    <AuthLayout
      eyebrow="Email verification"
      title="Verify the account before the first sign in."
      description="This closes the loop on registration, prevents spoofed accounts, and keeps the session boundary tight."
    >
      <Card className="w-full max-w-md text-center">
        <h2 className="text-2xl font-semibold text-white">Verify email</h2>
        <p className="mt-3 text-sm text-slate-400">{email ? `Verifying ${email}` : 'Open the verification link from your inbox.'}</p>
        {serverError && <p className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>}
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => email && authApi.resendVerification({ email })} variant="secondary">
            Resend link
          </Button>
          <Link to="/login">
            <Button variant="ghost">Back to login</Button>
          </Link>
        </div>
      </Card>
    </AuthLayout>
  );
}
