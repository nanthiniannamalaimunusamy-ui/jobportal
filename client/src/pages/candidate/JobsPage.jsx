import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { candidateApi } from '../../api/candidate';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';

const filterDefaults = {
  search: '',
  remoteType: '',
  employmentType: '',
  city: '',
  country: ''
};

export default function JobsPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState(filterDefaults);
  const jobsQuery = useQuery({
    queryKey: ['candidate', 'jobs', filters],
    queryFn: () => candidateApi.jobs(filters)
  });

  const bookmarkMutation = useMutation({
    mutationFn: candidateApi.toggleBookmark,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['candidate', 'jobs'] });
      queryClient.invalidateQueries({ queryKey: ['candidate', 'bookmarks'] });
    }
  });

  const jobs = useMemo(() => jobsQuery.data?.data?.items || [], [jobsQuery.data]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Candidate workspace"
          title="Search published jobs"
          description="Filter by location, employment type, and remote setup. Saved state and application state are merged into each listing."
        />
        <Card>
          <div className="grid gap-4 md:grid-cols-5">
            <Input label="Search" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
            <Input label="Remote" value={filters.remoteType} onChange={(event) => setFilters((current) => ({ ...current, remoteType: event.target.value }))} placeholder="remote" />
            <Input label="Employment" value={filters.employmentType} onChange={(event) => setFilters((current) => ({ ...current, employmentType: event.target.value }))} placeholder="full-time" />
            <Input label="City" value={filters.city} onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))} />
            <Input label="Country" value={filters.country} onChange={(event) => setFilters((current) => ({ ...current, country: event.target.value }))} />
          </div>
        </Card>
        <div className="grid gap-4">
          {jobs.map((job) => (
            <Card key={job._id} className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={job.status === 'published' ? 'success' : 'warning'}>{job.status}</Badge>
                    {job.featured && <Badge tone="info">Featured</Badge>}
                    {job.isSaved && <Badge tone="success">Saved</Badge>}
                    {job.hasApplied && <Badge tone="warning">Applied</Badge>}
                  </div>
                  <h2 className="mt-3 text-xl font-semibold text-white">{job.title}</h2>
                  <p className="mt-2 text-sm text-slate-400">{job.company?.name} · {job.location?.city || 'Global'} · {job.remoteType}</p>
                  <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-300 line-clamp-3">{job.description}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button variant="secondary" onClick={() => bookmarkMutation.mutate(job._id)}>
                    {job.isSaved ? 'Unsave' : 'Save'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
