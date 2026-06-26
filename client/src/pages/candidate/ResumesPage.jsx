import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { candidateApi } from '../../api/candidate';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export default function ResumesPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const resumesQuery = useQuery({ queryKey: ['candidate', 'resumes'], queryFn: candidateApi.resumes });

  const uploadMutation = useMutation({
    mutationFn: candidateApi.uploadResume,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['candidate', 'resumes'] });
    }
  });

  const setPrimaryMutation = useMutation({
    mutationFn: candidateApi.setPrimaryResume,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['candidate', 'resumes'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: candidateApi.deleteResume,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: ['candidate', 'resumes'] });
    }
  });

  const resumes = resumesQuery.data?.data || [];

  const onSelectFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('isPrimary', 'true');
    await uploadMutation.mutateAsync(formData);
    event.target.value = '';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Candidate workspace"
          title="Resumes"
          description="Upload and manage resume files for applications and parsing workflows."
          actions={<Button onClick={() => fileInputRef.current?.click()}>Upload resume</Button>}
        />
        <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={onSelectFile} />
        <div className="grid gap-4">
          {resumes.map((resume) => (
            <Card key={resume._id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-white">{resume.originalName}</h2>
                  {resume.isPrimary && <Badge tone="success">Primary</Badge>}
                </div>
                <p className="mt-1 text-sm text-slate-400">{resume.mimeType} · {(resume.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setPrimaryMutation.mutate(resume._id)}>Set primary</Button>
                <Button variant="ghost" onClick={() => deleteMutation.mutate(resume._id)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
