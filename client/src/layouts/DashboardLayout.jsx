import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

const candidateNavItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/saved-jobs', label: 'Saved Jobs' },
  { to: '/applications', label: 'Applications' },
  { to: '/resumes', label: 'Resumes' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profile' }
];

const employerNavItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/employer/jobs', label: 'Jobs' },
  { to: '/employer/applications', label: 'Applications' },
  { to: '/employer/interviews', label: 'Interviews' },
  { to: '/employer/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profile' }
];

export const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navItems = user?.role === 'employer' ? employerNavItems : candidateNavItems;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="border-b border-white/10 bg-white/5 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
          <Link to="/dashboard" className="text-xl font-bold tracking-tight text-white">
            Job Portal
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm text-slate-300">Signed in as</p>
              <p className="font-semibold">{user?.fullName || user?.email}</p>
            </div>
            <Button variant="secondary" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block rounded-2xl px-4 py-3 text-sm transition ${isActive ? 'bg-brand-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
};
