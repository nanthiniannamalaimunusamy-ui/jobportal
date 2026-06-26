import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { candidateApi } from '../../api/candidate';
import { Badge } from '../../components/ui/Badge';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuth();
  const overviewQuery = useQuery({ queryKey: ['candidate', 'overview'], queryFn: candidateApi.overview });
  const overview = overviewQuery.data?.data;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Welcome back, {user?.firstName || 'User'}</h1>
          <p className="mt-2 text-slate-400">Your session is secured with refresh tokens and protected cookies.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Account status" value={user?.isEmailVerified ? 'Verified' : 'Pending'} note="Email verification state" />
          <StatCard label="Role" value={user?.role || 'candidate'} note="Role-based access control" />
          <StatCard label="Session" value="Active" note="HTTP-only cookie session" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard label="Saved jobs" value={overview?.savedJobs ?? 0} note="Bookmarks tracked" />
          <StatCard label="Applications" value={overview?.applications ?? 0} note="Submitted applications" />
          <StatCard label="Notifications" value={overview?.notifications ?? 0} note="Unread alerts" />
          <StatCard label="Resumes" value={overview?.resumes ?? 0} note="Uploaded documents" />
        </div>
        <Card>
          <h2 className="text-xl font-semibold text-white">Profile snapshot</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">Full name</p>
              <p className="mt-1 text-lg text-white">{user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Email</p>
              <p className="mt-1 text-lg text-white">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Phone</p>
              <p className="mt-1 text-lg text-white">{user?.phone || 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Last login</p>
              <p className="mt-1 text-lg text-white">{user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'First session'}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-white">Recent jobs</h2>
            <Link className="text-sm text-brand-300 hover:text-brand-200" to="/jobs">Browse all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {(overview?.recentJobs || []).slice(0, 3).map((job) => (
              <div key={job._id} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white">{job.title}</p>
                    {job.featured && <Badge tone="info">Featured</Badge>}
                  </div>
                  <p className="text-sm text-slate-400">{job.company?.name} · {job.remoteType}</p>
                </div>
                <Link className="text-sm text-brand-300 hover:text-brand-200" to="/jobs">View jobs</Link>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </DashboardLayout>
  );
}
