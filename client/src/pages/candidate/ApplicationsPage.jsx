import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { candidateApi } from '../../api/candidate';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export default function ApplicationsPage() {
  const queryClient = useQueryClient();
  const applicationsQuery = useQuery({ queryKey: ['candidate', 'applications'], queryFn: candidateApi.applications });

  const withdrawMutation = useMutation({
    mutationFn: candidateApi.withdrawApplication,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['candidate', 'applications'] });
      queryClient.invalidateQueries({ queryKey: ['candidate', 'jobs'] });
    }
  });

  const applications = applicationsQuery.data?.data || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Candidate workspace" title="Applications" description="Monitor status changes and withdraw a submission when needed." />
        <div className="grid gap-4">
          {applications.map((item) => (
            <Card key={item._id} className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <Badge tone={item.status === 'rejected' ? 'danger' : item.status === 'accepted' ? 'success' : 'info'}>{item.status}</Badge>
                  <h2 className="mt-3 text-lg font-semibold text-white">{item.job?.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">{item.company?.name}</p>
                </div>
                {item.status !== 'withdrawn' && (
                  <Button variant="secondary" onClick={() => withdrawMutation.mutate(item._id)}>
                    Withdraw
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
