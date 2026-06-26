import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { employerApi } from '../../api/employer';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export default function EmployerNotificationsPage() {
  const queryClient = useQueryClient();
  const notificationsQuery = useQuery({ queryKey: ['employer', 'notifications'], queryFn: employerApi.notifications });

  const readMutation = useMutation({
    mutationFn: employerApi.markNotificationRead,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['employer', 'notifications'] });
    }
  });

  const notifications = notificationsQuery.data?.data || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Employer workspace" title="Notifications" description="Track application submissions, interview updates, and system alerts." />
        <div className="grid gap-4">
          {notifications.map((notification) => (
            <Card key={notification._id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-white">{notification.title}</h2>
                  {!notification.readAt && <Badge tone="info">New</Badge>}
                </div>
                <p className="mt-1 text-sm text-slate-400">{notification.message}</p>
              </div>
              {!notification.readAt && <Button variant="secondary" onClick={() => readMutation.mutate(notification._id)}>Mark read</Button>}
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
