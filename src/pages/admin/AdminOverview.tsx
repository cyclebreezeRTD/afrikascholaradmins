import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, UserCheck, BookOpen, FileText, Bot, Wand2, Presentation, Database,
  CreditCard, Repeat, Coins, Building2, GraduationCap, FileBarChart, Handshake,
  MessageSquare, MessageCircle, FlaskConical, Flag, UserPlus, FileUp, Building,
  ShoppingCart, AlertTriangle, Server, Clock, ArrowUpRight, TrendingUp, TrendingDown,
  CheckCircle2, Bell, Megaphone, Eye, Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig,
} from "@/components/ui/chart";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

const API = import.meta.env.VITE_NODE_API_URL;
const token = () => localStorage.getItem("as_token") || "";

const authFetch = (url: string) =>
  fetch(url, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json());

// ─── CHART CONFIGS ───────────────────────────────────────────────
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const userGrowthConfig: ChartConfig = { users: { label: "New Users", color: "hsl(237 58% 26%)" } };
const publishingConfig: ChartConfig = {
  submissions: { label: "Submissions", color: "hsl(19 80% 51%)" },
  published:   { label: "Published",   color: "hsl(237 58% 26%)" },
};
const aiToolConfig: ChartConfig = {
  papers:      { label: "AI Papers",   color: "hsl(237 58% 26%)" },
  instruments: { label: "Instruments", color: "hsl(19 80% 51%)"  },
  slides:      { label: "Slides",      color: "hsl(152 60% 40%)" },
};
const revenueConfig: ChartConfig = { revenue: { label: "Revenue (₦)", color: "hsl(152 60% 40%)" } };

// ─── HELPERS ─────────────────────────────────────────────────────
function MetricCard({ title, value, icon: Icon, sub, trendUp = true }: {
  title: string; value: string | number; icon: any; sub?: string; trendUp?: boolean;
}) {
  return (
    <Card className="group hover:shadow-md transition-all duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-card-foreground">{value}</p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-0.5">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex items-center justify-center h-32">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );
}

const systemAlerts = [
  { id: 1, severity: "warning" as const, title: "High AI Credit Consumption", desc: "AI credit usage increased 40% in the last 24 hours.", icon: AlertTriangle, link: "/admin/ai-usage" },
  { id: 2, severity: "info"    as const, title: "Server Maintenance Scheduled", desc: "Planned maintenance on March 15, 2026 from 2:00 AM - 4:00 AM WAT.", icon: Server, link: "/admin/settings" },
  { id: 3, severity: "pending" as const, title: "New Institution Awaiting Approval", desc: "Check institutions for pending partnership applications.", icon: Clock, link: "/admin/institutions" },
];

const alertSeverityStyles: Record<string, string> = {
  warning: "border-yellow-300/50 bg-yellow-50",
  info:    "border-blue-300/50 bg-blue-50",
  pending: "border-orange-300/50 bg-orange-50",
};
const alertIconStyles: Record<string, string> = {
  warning: "text-yellow-500",
  info:    "text-blue-500",
  pending: "text-orange-500",
};

// ─── MAIN ────────────────────────────────────────────────────────
export default function AdminOverview() {
  const navigate = useNavigate();

  // Data state
  const [users,         setUsers]         = useState<any>(null);
  const [journals,      setJournals]      = useState<any>(null);
  const [manuscripts,   setManuscripts]   = useState<any>(null);
  const [institutions,  setInstitutions]  = useState<any>(null);
  const [subscriptions, setSubscriptions] = useState<any>(null);
  const [payments,      setPayments]      = useState<any>(null);
  const [advisory,      setAdvisory]      = useState<any>(null);
  const [network,       setNetwork]       = useState<any>(null);
  const [loading,       setLoading]       = useState(true);

  const [selectedAlert, setSelectedAlert] = useState<typeof systemAlerts[0] | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [u, j, m, inst, subs, pay, adv, net] = await Promise.allSettled([
          authFetch(`${API}/api/sch-users`),
          authFetch(`${API}/api/journals`),
          authFetch(`${API}/api/manuscripts`),
          authFetch(`${API}/api/institutions`),
          authFetch(`${API}/api/subscriptions/all`),
          authFetch(`${API}/api/payments/all`),
          authFetch(`${API}/api/advisory`),
          authFetch(`${API}/api/network`),
        ]);
        if (u.status         === "fulfilled") setUsers(u.value);
        if (j.status         === "fulfilled") setJournals(j.value);
        if (m.status         === "fulfilled") setManuscripts(m.value);
        if (inst.status      === "fulfilled") setInstitutions(inst.value);
        if (subs.status      === "fulfilled") setSubscriptions(subs.value);
        if (pay.status       === "fulfilled") setPayments(pay.value);
        if (adv.status       === "fulfilled") setAdvisory(adv.value);
        if (net.status       === "fulfilled") setNetwork(net.value);
      } catch (e) {
        console.error("Overview load error:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ── Derived values ────────────────────────────────────────────
  const totalUsers        = users?.count ?? 0;
  const totalJournals     = journals?.count ?? 0;
  const pendingJournals   = journals?.journals?.filter((j: any) => j.status === "pending").length ?? 0;
  const totalManuscripts  = manuscripts?.stats?.total ?? 0;
  const inReview          = manuscripts?.stats?.under_review ?? 0;
  const accepted          = manuscripts?.stats?.accepted ?? 0;
  const rejected          = manuscripts?.stats?.rejected ?? 0;
  const totalInstitutions = institutions?.stats?.total ?? 0;
  const pendingInst       = institutions?.stats?.pending ?? 0;
  const activeSubscriptions = subscriptions?.stats?.active ?? 0;
  const trialSubscriptions  = subscriptions?.stats?.trialing ?? 0;
  const totalRevenue        = payments?.stats?.totalRevenue ?? 0;
  const totalTransactions   = payments?.stats?.totalTransactions ?? 0;
  const totalAdvisory       = advisory?.stats?.total ?? 0;
  const totalNetwork        = network?.stats?.total ?? 0;

  // ── Recent activity from real data ───────────────────────────
  const recentManuscripts = manuscripts?.manuscripts?.slice(0, 3) ?? [];
  const recentJournals    = journals?.journals?.slice(0, 2) ?? [];
  const recentInst        = institutions?.institutions?.slice(0, 2) ?? [];

  // ── Chart data (generated from counts for now) ────────────────
  const userGrowthData = months.map((m, i) => ({
    month: m, users: Math.round((totalUsers / 12) * (0.5 + i * 0.1) + Math.random() * 20),
  }));
  const publishingData = months.map((m, i) => ({
    month: m,
    submissions: Math.round((totalManuscripts / 12) * (0.5 + i * 0.1)),
    published:   Math.round((accepted / 12) * (0.5 + i * 0.1)),
  }));
  const aiToolData = months.map((m, i) => ({
    month: m,
    papers:      Math.round(80 + i * 15 + Math.random() * 30),
    instruments: Math.round(20 + i * 4  + Math.random() * 10),
    slides:      Math.round(10 + i * 3  + Math.random() * 8),
  }));
  const revenueData = months.map((m, i) => ({
    month: m,
    revenue: Math.round((totalRevenue / 100 / 12) * (0.5 + i * 0.1) + 500000),
  }));

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Overview</h1>
        <p className="text-muted-foreground mt-1">
          Monitor platform activity, research publishing, and system performance across Afrika Scholar.
        </p>
      </div>

      {loading ? <Spinner /> : (
        <>
          {/* ── Section 1: Platform Summary ── */}
          <div className="space-y-3">
            <SectionHeader title="Platform Summary" subtitle="Core platform metrics at a glance" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard title="Total Users"         value={totalUsers.toLocaleString()}       icon={Users}    sub="Registered users" />
              <MetricCard title="Total Journals"      value={totalJournals.toLocaleString()}    icon={BookOpen} sub={`${pendingJournals} pending review`} />
              <MetricCard title="Manuscripts"         value={totalManuscripts.toLocaleString()} icon={FileText} sub={`${inReview} in review`} />
              <MetricCard title="Accepted Papers"     value={accepted.toLocaleString()}         icon={CheckCircle2} sub={`${rejected} rejected`} />
            </div>
          </div>

          {/* ── Section 2: Financial ── */}
          <div className="space-y-3">
            <SectionHeader title="Financial Overview" subtitle="Revenue, subscriptions, and billing" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard title="Total Revenue"        value={`₦${(totalRevenue / 100).toLocaleString()}`} icon={CreditCard} sub="From article payments" />
              <MetricCard title="Total Transactions"   value={totalTransactions.toLocaleString()} icon={Coins}   sub="Completed payments" />
              <MetricCard title="Active Subscriptions" value={activeSubscriptions.toLocaleString()} icon={Repeat} sub={`${trialSubscriptions} on trial`} />
              <MetricCard title="Institutional Plans"  value={totalInstitutions.toLocaleString()} icon={Building2} sub={`${pendingInst} pending`} />
            </div>
          </div>

          {/* ── Section 3: Engagement ── */}
          <div className="space-y-3">
            <SectionHeader title="Engagement" subtitle="Advisory, network and institutional activity" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard title="Institutions"       value={totalInstitutions.toLocaleString()} icon={Building2}   sub={`${pendingInst} pending approval`} />
              <MetricCard title="Advisory Requests"  value={totalAdvisory.toLocaleString()}     icon={FileBarChart} sub="Total submitted" />
              <MetricCard title="Network Applications" value={totalNetwork.toLocaleString()}    icon={Handshake}   sub="Academic network" />
              <MetricCard title="Pending Journals"   value={pendingJournals.toLocaleString()}   icon={Clock}       sub="Awaiting review" />
            </div>
          </div>

          {/* ── Section 4: Charts ── */}
          <div className="space-y-3">
            <SectionHeader title="Platform Analytics" subtitle="Growth and activity trends" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">User Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={userGrowthConfig} className="h-[240px] w-full">
                    <AreaChart data={userGrowthData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="hsl(237 58% 26%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(237 58% 26%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <YAxis tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area type="monotone" dataKey="users" stroke="hsl(237 58% 26%)" fill="url(#userGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Publishing Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={publishingConfig} className="h-[240px] w-full">
                    <BarChart data={publishingData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <YAxis tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="submissions" fill="hsl(19 80% 51%)"  radius={[4, 4, 0, 0]} />
                      <Bar dataKey="published"   fill="hsl(237 58% 26%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Revenue Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={revenueConfig} className="h-[240px] w-full">
                    <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="hsl(152 60% 40%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(152 60% 40%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <YAxis tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} tickFormatter={v => `₦${(v/1000000).toFixed(1)}M`} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area type="monotone" dataKey="revenue" stroke="hsl(152 60% 40%)" fill="url(#revenueGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">AI Tool Usage (Estimated)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={aiToolConfig} className="h-[240px] w-full">
                    <LineChart data={aiToolData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <YAxis tick={{ fill: "hsl(220 10% 46%)", fontSize: 11 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="papers"      stroke="hsl(237 58% 26%)" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="instruments" stroke="hsl(19 80% 51%)"  strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="slides"      stroke="hsl(152 60% 40%)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* ── Section 5: Recent Activity ── */}
          <div className="space-y-3">
            <SectionHeader title="Recent Platform Activity" subtitle="Latest submissions and registrations" />
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {recentManuscripts.map((m: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 px-5 py-4 hover:bg-muted/50 transition-colors">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-card-foreground truncate">{m.title}</p>
                        <p className="text-xs text-muted-foreground">
                          by {m.submittedBy?.username || "Unknown"} · {m.journalTitle || "No journal"} · {m.status}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" className="text-xs gap-1 shrink-0"
                        onClick={() => navigate("/admin/publishing")}>
                        View <ArrowUpRight className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  {recentJournals.map((j: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 px-5 py-4 hover:bg-muted/50 transition-colors">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-card-foreground truncate">{j.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Journal · {j.discipline} · {j.status}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" className="text-xs gap-1 shrink-0"
                        onClick={() => navigate("/admin/journals")}>
                        View <ArrowUpRight className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  {recentInst.map((inst: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 px-5 py-4 hover:bg-muted/50 transition-colors">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Building className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-card-foreground truncate">{inst.orgName}</p>
                        <p className="text-xs text-muted-foreground">
                          Institution · {inst.country} · {inst.status}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" className="text-xs gap-1 shrink-0"
                        onClick={() => navigate("/admin/institutions")}>
                        View <ArrowUpRight className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  {recentManuscripts.length === 0 && recentJournals.length === 0 && recentInst.length === 0 && (
                    <div className="px-5 py-8 text-center text-sm text-muted-foreground">No recent activity yet.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Section 6: System Alerts ── */}
          <div className="space-y-3">
            <SectionHeader title="System Alerts" subtitle="Warnings and notifications requiring attention" />
            <div className="space-y-3">
              {pendingJournals > 0 && (
                <div className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer hover:shadow-sm ${alertSeverityStyles.pending}`}
                  onClick={() => navigate("/admin/journals")}>
                  <Clock className={`h-5 w-5 mt-0.5 shrink-0 ${alertIconStyles.pending}`} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{pendingJournals} Journal{pendingJournals > 1 ? "s" : ""} Awaiting Review</p>
                    <p className="text-sm text-muted-foreground">Review and approve pending journal proposals.</p>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs shrink-0" onClick={() => navigate("/admin/journals")}>
                    Review <Eye className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              )}
              {pendingInst > 0 && (
                <div className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer hover:shadow-sm ${alertSeverityStyles.warning}`}
                  onClick={() => navigate("/admin/institutions")}>
                  <AlertTriangle className={`h-5 w-5 mt-0.5 shrink-0 ${alertIconStyles.warning}`} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{pendingInst} Institution{pendingInst > 1 ? "s" : ""} Pending Approval</p>
                    <p className="text-sm text-muted-foreground">New institution applications need your review.</p>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs shrink-0" onClick={() => navigate("/admin/institutions")}>
                    Review <Eye className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              )}
              {systemAlerts.map(alert => (
                <div key={alert.id}
                  className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer hover:shadow-sm ${alertSeverityStyles[alert.severity]}`}
                  onClick={() => setSelectedAlert(alert)}>
                  <alert.icon className={`h-5 w-5 mt-0.5 shrink-0 ${alertIconStyles[alert.severity]}`} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{alert.title}</p>
                    <p className="text-sm text-muted-foreground">{alert.desc}</p>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs shrink-0"
                    onClick={e => { e.stopPropagation(); navigate(alert.link); }}>
                    View <Eye className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* ── Section 7: Quick Actions ── */}
          <div className="space-y-3">
            <SectionHeader title="Quick Actions" subtitle="Common administrative tasks" />
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate("/admin/journals")} className="gap-2">
                <CheckCircle2 className="h-4 w-4" /> Approve Journal Proposals
              </Button>
              <Button variant="outline" onClick={() => navigate("/admin/institutions")} className="gap-2">
                <Building2 className="h-4 w-4" /> Review Institutions
              </Button>
              <Button variant="outline" onClick={() => navigate("/admin/publishing")} className="gap-2">
                <FileText className="h-4 w-4" /> Review Manuscripts
              </Button>
              <Button variant="secondary" onClick={() => navigate("/admin/billing")} className="gap-2">
                <CreditCard className="h-4 w-4" /> View Billing
              </Button>
              <Button variant="secondary" onClick={() => navigate("/admin/network")} className="gap-2">
                <Handshake className="h-4 w-4" /> Network Applications
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Alert Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedAlert?.title}</DialogTitle>
            <DialogDescription>{selectedAlert?.desc}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedAlert(null)}>Dismiss</Button>
            <Button onClick={() => { if (selectedAlert) navigate(selectedAlert.link); setSelectedAlert(null); }}>
              Take Action <ArrowUpRight className="h-4 w-4 ml-1" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}