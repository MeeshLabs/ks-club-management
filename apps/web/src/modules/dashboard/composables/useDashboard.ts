import { onMounted } from "vue";
import { useSession } from "../../core/store/session";
import { useDashboardStore } from "../store/dashboardStore";

export function useDashboard() {
  const session = useSession();
  const dashboard = useDashboardStore();

  onMounted(() => dashboard.load(session.isStaff));

  return dashboard;
}
