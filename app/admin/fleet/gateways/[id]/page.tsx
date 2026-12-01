import GatewayDetail from '@/components/fleet-admin/GatewayDetail';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <GatewayDetail id={params.id} />;
}
