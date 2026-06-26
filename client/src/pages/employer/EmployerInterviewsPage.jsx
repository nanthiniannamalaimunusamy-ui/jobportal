import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { employerApi } from '../../api/employer';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export default function EmployerInterviewsPage() {
  const queryClient = useQueryClient();
  const interviewsQuery = useQuery({ queryKey: ['employer', 'interviews'], queryFn: () => employerApi.interviews({}) });

  const cancelMutation = useMutation({
    mutationFn: employerApi.cancelInterview,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['employer', 'interviews'] });
      queryClient.invalidateQueries({ queryKey: ['employer', 'overview'] });
    }
  });

  const interviews = interviewsQuery.data?.data?.items || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Employer workspace" title="Interviews" description="Schedule and manage candidate interviews for your open positions." />
        <div className="grid gap-4">
          {interviews.map((interview) => (
            <Card key={interview._id} className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={interview.status === 'scheduled' ? 'success' : interview.status === 'cancelled' ? 'danger' : 'info'}>{interview.status}</Badge>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-white">{interview.candidate?.firstName} {interview.candidate?.lastName}</h2>
                  <p className="text-sm text-slate-400">{interview.job?.title}</p>
                  <p className="mt-2 text-sm text-slate-300">
                    {new Date(interview.scheduledAt).toLocaleString()} · {interview.mode}
                  </p>
                  {interview.meetingLink && <p className="text-sm text-brand-300">{interview.meetingLink}</p>}
                </div>
              </div>
              <div className="flex gap-2 border-t border-white/10 pt-4">
                {interview.status === 'scheduled' && <Button size="sm" variant="secondary" onClick={() => cancelMutation.mutate(interview._id)}>Cancel</Button>}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
