import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { candidateApi } from '../../api/candidate';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';

export default function EmployerProfilePage() {
  const { userId } = useParams();
  const employerQuery = useQuery({ queryKey: ['candidate', 'employer', userId], queryFn: () => candidateApi.employerProfile(userId), enabled: Boolean(userId) });
  const employer = employerQuery.data?.data?.company || employerQuery.data?.data || null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader eyebrow="Candidate workspace" title="Employer profile" description="Review the company before applying or accepting an interview." />
        <Card>
          <h2 className="text-2xl font-semibold text-white">{employer?.name || 'Employer not found'}</h2>
          <p className="mt-2 text-slate-400">{employer?.description || 'No company profile details available.'}</p>
        </Card>
      </div>
    </DashboardLayout>
  );
}
