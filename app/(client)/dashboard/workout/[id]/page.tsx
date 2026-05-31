import WorkoutDetailClient from './WorkoutDetailClient'

export default async function WorkoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <WorkoutDetailClient dayId={id} />
}
