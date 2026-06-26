import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { candidateApi } from '../../api/candidate';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function SavedJobsPage() {
  const queryClient = useQueryClient();
  const bookmarksQuery = useQuery({ queryKey: ['candidate', 'bookmarks'], queryFn: candidateApi.bookmarks });

  const toggleMutation = useMutation({
    mutationFn: candidateApi.toggleBookmark,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['candidate', 'bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['candidate', 'jobs'] });
    }
  });

  const bookmarks = bookmarksQuery.data?.data || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Candidate workspace" title="Saved jobs" description="Track the jobs you want to revisit later." />
        <div className="grid gap-4">
          {bookmarks.map((item) => (
            <Card key={item._id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">{item.job?.title}</h2>
                <p className="mt-1 text-sm text-slate-400">{item.job?.company?.name} · {item.job?.location?.city || 'Remote friendly'}</p>
              </div>
              <Button variant="secondary" onClick={() => toggleMutation.mutate(item.job?._id)}>
                Remove
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
