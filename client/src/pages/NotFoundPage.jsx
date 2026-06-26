import { Link } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <AuthLayout
      eyebrow="Not found"
      title="The page you requested does not exist."
      description="Use the links below to return to the authenticated areas of the app."
    >
      <Card className="w-full max-w-md text-center">
        <h2 className="text-2xl font-semibold text-white">404</h2>
        <p className="mt-3 text-sm text-slate-400">That route is not available.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/dashboard"><Button>Dashboard</Button></Link>
          <Link to="/login"><Button variant="secondary">Login</Button></Link>
        </div>
      </Card>
    </AuthLayout>
  );
}
