import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { employerApi } from '../../api/employer';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

export default function EmployerJobsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('');
  const jobsQuery = useQuery({ queryKey: ['employer', 'jobs', filter], queryFn: () => employerApi.jobs(filter ? { status: filter } : {}) });

  const publishMutation = useMutation({
    mutationFn: employerApi.publishJob,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['employer', 'jobs'] });
      queryClient.invalidateQueries({ queryKey: ['employer', 'overview'] });
    }
  });

  const closeMutation = useMutation({
    mutationFn: employerApi.closeJob,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['employer', 'jobs'] });
      queryClient.invalidateQueries({ queryKey: ['employer', 'overview'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: employerApi.deleteJob,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['employer', 'jobs'] });
      queryClient.invalidateQueries({ queryKey: ['employer', 'overview'] });
    }
  });

  const jobs = jobsQuery.data?.data?.items || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Employer workspace" title="Job postings" description="Create, publish, and manage job listings for your company." />
        <Card>
          <div className="flex gap-2">
            {['', 'draft', 'published', 'closed'].map((status) => (
              <Button
                key={status}
                variant={filter === status ? 'primary' : 'secondary'}
                onClick={() => setFilter(status)}
              >
                {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'All'}
              </Button>
            ))}
          </div>
        </Card>
        <div className="grid gap-4">
          {jobs.map((job) => (
            <Card key={job._id} className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={job.status === 'published' ? 'success' : job.status === 'draft' ? 'warning' : 'danger'}>{job.status}</Badge>
                    {job.featured && <Badge tone="info">Featured</Badge>}
                  </div>
                  <h2 className="mt-3 text-xl font-semibold text-white">{job.title}</h2>
                  <p className="mt-2 text-sm text-slate-400">{job.employmentType} · {job.remoteType} · {job.location?.city || 'Global'}</p>
                  <p className="mt-3 max-w-2xl text-sm text-slate-300 line-clamp-2">{job.description}</p>
                </div>
                <div className="flex flex-col gap-2">
                  {job.status === 'draft' && <Button onClick={() => publishMutation.mutate(job._id)}>Publish</Button>}
                  {job.status === 'published' && <Button onClick={() => closeMutation.mutate(job._id)}>Close</Button>}
                  <Button variant="secondary" onClick={() => deleteMutation.mutate(job._id)}>Delete</Button>
                </div>
              </div>
              <div className="flex gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-xs text-slate-400">Views</p>
                  <p className="text-lg font-semibold text-white">{job.viewCount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Applicants</p>
                  <p className="text-lg font-semibold text-white">{job.applicantCount}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
