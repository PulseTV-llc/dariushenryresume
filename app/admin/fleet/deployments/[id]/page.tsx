import { DeploymentDetail } from '@/components/fleet-admin/Deployments';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <DeploymentDetail id={params.id} />;
}
