interface ActivityPageProps {
  params: Promise<{
    activityID: string;
  }>;
}

export default async function ActivityPage({ params }: ActivityPageProps) {
  const { activityID } = await params;

  return (
    <div>
      <h1>Activity Details</h1>
      <p>Activity ID: {activityID}</p>
    </div>
  );
}
