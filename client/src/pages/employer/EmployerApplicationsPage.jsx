import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { employerApi } from '../../api/employer';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';

export default function EmployerApplicationsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('');
  const applicationsQuery = useQuery({ queryKey: ['employer', 'applications', filter], queryFn: () => employerApi.applications(filter ? { status: filter } : {}) });

  const statusMutation = useMutation({
    mutationFn: ({ applicationId, status, note }) => employerApi.updateApplicationStatus(applicationId, { status, note }),
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['employer', 'applications'] });
      queryClient.invalidateQueries({ queryKey: ['employer', 'overview'] });
    }
  });

  const applications = applicationsQuery.data?.data?.items || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Employer workspace" title="Applications" description="Review and manage candidate applications across all your job postings." />
        <Card>
          <div className="flex flex-wrap gap-2">
            {['', 'applied', 'under_review', 'shortlisted', 'interview', 'offered', 'rejected'].map((status) => (
              <Button
                key={status}
                variant={filter === status ? 'primary' : 'secondary'}
                onClick={() => setFilter(status)}
              >
                {status ? status.replace(/_/g, ' ').charAt(0).toUpperCase() + status.replace(/_/g, ' ').slice(1) : 'All'}
              </Button>
            ))}
          </div>
        </Card>
        <div className="grid gap-4">
          {applications.map((app) => (
            <Card key={app._id} className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={app.status === 'rejected' ? 'danger' : app.status === 'accepted' ? 'success' : 'info'}>{app.status}</Badge>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-white">{app.candidate?.firstName} {app.candidate?.lastName}</h2>
                  <p className="text-sm text-slate-400">{app.job?.title}</p>
                  {app.coverLetter && <p className="mt-2 max-w-2xl text-sm text-slate-300 line-clamp-2">{app.coverLetter}</p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => statusMutation.mutate({ applicationId: app._id, status: 'shortlisted', note: '' })}
                >
                  Shortlist
                </Button>
                <Button size="sm" variant="secondary" onClick={() => statusMutation.mutate({ applicationId: app._id, status: 'rejected', note: '' })}>
                  Reject
                </Button>
                <Button size="sm" onClick={() => statusMutation.mutate({ applicationId: app._id, status: 'interview', note: '' })}>
                  Interview
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
