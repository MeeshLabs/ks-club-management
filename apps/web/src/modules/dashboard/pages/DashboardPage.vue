<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useSession } from "../../core/store/session";
import { useDashboard } from "../composables/useDashboard";
import DashboardWelcome from "../components/DashboardWelcome.vue";
import { Badge, Card } from "@meeshlabs/foundation";

const session = useSession();
const { mine, club, error } = useDashboard();
</script>

<template>
  <div class="dashboard stack">
    <DashboardWelcome :display-name="session.me?.displayName ?? 'member'" />

    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <section v-if="mine" class="member-grid" aria-label="Your account summary">
      <Card title="Outstanding fees" description="Your current unpaid balance" elevation="brand">
        <div class="metric">Rs. {{ mine.outstanding }}</div>
        <Badge :text="Number(mine.outstanding) > 0 ? 'Pending' : 'Paid'" :variant="Number(mine.outstanding) > 0 ? 'warning' : 'success'" />
      </Card>
      <Card title="Account status" description="Membership fee status">
        <div class="status-row"><Badge :text="Number(mine.outstanding) > 0 ? 'Pending' : 'Paid'" :variant="Number(mine.outstanding) > 0 ? 'warning' : 'success'" /><span class="muted">{{ Number(mine.outstanding) > 0 ? "Action may be needed" : "You’re all caught up" }}</span></div>
        <RouterLink class="text-link" to="/my">View fee details <span aria-hidden="true">→</span></RouterLink>
      </Card>
    </section>

    <template v-if="club">
      <section class="stats-grid" aria-label="Club summary">
        <Card title="Financial year" description="Current club reporting year"><div class="metric">{{ club.year }}</div><div class="metric-note">Active reporting period</div></Card>
        <Card title="Quick access" description="Common club tasks"><div class="quick-links"><RouterLink to="/payments">Record payment <span>→</span></RouterLink><RouterLink to="/expenses">Add expense <span>→</span></RouterLink><RouterLink to="/members">Manage members <span>→</span></RouterLink></div></Card>
        <Card title="Club workspace" description="Your staff tools are ready"><div class="workspace-icon" aria-hidden="true">✓</div><div class="metric-note">Use the navigation to review club activity.</div></Card>
      </section>

      <section class="lower-grid">
        <Card title="Get started" description="Keep club records up to date">
          <div class="action-list"><RouterLink to="/payments"><span class="action-icon teal">↗</span><span><strong>Record a payment</strong><small>Log a member fee or other receipt</small></span><b>→</b></RouterLink><RouterLink to="/expenses"><span class="action-icon orange">↘</span><span><strong>Record an expense</strong><small>Track club spending</small></span><b>→</b></RouterLink><RouterLink to="/members"><span class="action-icon blue">♙</span><span><strong>Review members</strong><small>View membership and account details</small></span><b>→</b></RouterLink></div>
        </Card>
        <Card title="Club year {{ club.year }}" description="Reporting period">
          <div class="year-panel"><span class="year-icon">▦</span><div><strong>Ready for monthly close</strong><p>Review income, expenses and balances from Month close.</p></div></div>
          <RouterLink class="text-link" to="/month-close">Go to month close <span aria-hidden="true">→</span></RouterLink>
        </Card>
      </section>
    </template>
  </div>
</template>

<style scoped>
.member-grid, .stats-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.member-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.metric { margin: .2rem 0 .65rem; color: var(--brand-1000, #176b72); font-size: 1.8rem; font-weight: 750; letter-spacing: -.04em; }
.metric-note, .muted { color: var(--grey-700, #687586); font-size: .82rem; }
.status-row { display: flex; align-items: center; gap: .6rem; margin: .5rem 0 1rem; }
.text-link { display: inline-flex; gap: .5rem; align-items: center; margin-top: .8rem; color: var(--brand-1000, #176b72); text-decoration: none; font-size: .82rem; font-weight: 700; }
.text-link:hover { text-decoration: underline; }
.quick-links { display: grid; gap: .2rem; }
.quick-links a { display: flex; justify-content: space-between; padding: .38rem 0; color: var(--color-text-strong, #243447); text-decoration: none; font-size: .84rem; }
.quick-links a:hover { color: var(--brand-1000, #176b72); }
.workspace-icon { display: grid; place-items: center; width: 38px; height: 38px; margin: .25rem 0 .6rem; border-radius: 12px; background: var(--ks-success-soft); color: var(--green-1000, #168052); font-size: 1.15rem; font-weight: 800; }
.lower-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 1rem; }
.action-list { display: grid; }
.action-list a { display: flex; align-items: center; gap: .75rem; padding: .7rem 0; border-bottom: 1px solid var(--grey-100, #e4e8ee); color: inherit; text-decoration: none; }
.action-list a:last-child { border-bottom: 0; }
.action-list a > span:nth-child(2) { display: grid; flex: 1; gap: .2rem; }
.action-list strong { font-size: .82rem; }
.action-list small { color: var(--grey-700, #687586); font-size: .74rem; }
.action-list b { color: var(--grey-700, #687586); }
.action-icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; font-size: 1rem; }
.teal { color: var(--teal-1000, #08766d); background: var(--ks-info-soft); }.orange { color: var(--amber-1000, #bc5e1b); background: var(--ks-warning-soft); }.blue { color: var(--teal-1000, #326da1); background: var(--ks-info-soft); }
.year-panel { display: flex; align-items: flex-start; gap: .75rem; margin: .6rem 0; }
.year-icon { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px; color: var(--teal-1000, #326da1); background: var(--ks-info-soft); }
.year-panel strong { font-size: .84rem; }.year-panel p { margin: .25rem 0; color: var(--grey-700, #687586); font-size: .78rem; line-height: 1.5; }
.error { color: #b42318; }
@media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .stats-grid > :last-child { grid-column: span 2; } }
@media (max-width: 640px) { .stats-grid, .member-grid, .lower-grid { grid-template-columns: 1fr; }.stats-grid > :last-child { grid-column: auto; } }
</style>
