import GroupClient from "./GroupClient";

export default async function GroupPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ add?: string; view?: string }>;
}) {
  const { id } = await params;
  const { add, view } = await searchParams;
  return <GroupClient id={id} start={add === "1" ? "add" : view === "sheet" ? "results" : "intro"} />;
}
