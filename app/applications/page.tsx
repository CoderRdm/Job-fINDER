import { TrackerView } from "@/components/tracker/tracker-view";

export default function ApplicationsPage() {
  return (
    <TrackerView
      showDiscovery={false}
      title="My Applications"
      description="Manage your application pipeline with table and kanban views."
    />
  );
}
