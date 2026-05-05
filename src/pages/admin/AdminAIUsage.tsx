// import { useState } from "react";
// import { MetricCard } from "@/components/MetricCard";
// import { StatusBadge } from "@/components/StatusBadge";
// import { Button } from "@/components/ui/button";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { useToast } from "@/hooks/use-toast";
// import {
//   FileText, Database, Wrench, Presentation, Brain,
//   Coins, CreditCard, TrendingUp, Search, ShieldAlert,
//   UserCog, Ban, ClipboardList
// } from "lucide-react";
// import {
//   LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
// } from "recharts";

// // --- DATA ---

// const platformMetrics = [
//   { title: "AI Papers Generated", value: "1,420", icon: FileText, trend: "+18% this month" },
//   { title: "Datasets Analyzed", value: "860", icon: Database, trend: "+14% this month" },
//   { title: "Instruments Generated", value: "340", icon: Wrench, trend: "+9% this month" },
//   { title: "Slides Generated", value: "215", icon: Presentation, trend: "+22% this month" },
// ];

// const creditMetrics = [
//   { title: "Credits Purchased", value: "12,500", icon: CreditCard },
//   { title: "Credits Consumed", value: "9,200", icon: Coins, trend: "73.6% utilization" },
//   { title: "Credits Remaining", value: "3,300", icon: TrendingUp },
// ];

// const monthlyUsageData = [
//   { month: "Jan", "AI Paper Generator": 120, "Dataset Analysis": 60, "Instrument Studio": 30, "Slide Generator": 20, "Research Insights": 15 },
//   { month: "Feb", "AI Paper Generator": 180, "Dataset Analysis": 85, "Instrument Studio": 45, "Slide Generator": 30, "Research Insights": 25 },
//   { month: "Mar", "AI Paper Generator": 240, "Dataset Analysis": 110, "Instrument Studio": 55, "Slide Generator": 40, "Research Insights": 35 },
//   { month: "Apr", "AI Paper Generator": 310, "Dataset Analysis": 140, "Instrument Studio": 70, "Slide Generator": 55, "Research Insights": 50 },
//   { month: "May", "AI Paper Generator": 350, "Dataset Analysis": 165, "Instrument Studio": 80, "Slide Generator": 60, "Research Insights": 58 },
//   { month: "Jun", "AI Paper Generator": 420, "Dataset Analysis": 200, "Instrument Studio": 95, "Slide Generator": 70, "Research Insights": 65 },
// ];

// const chartColors = [
//   "hsl(19, 80%, 51%)",   // accent orange
//   "hsl(237, 58%, 26%)",  // primary blue
//   "hsl(152, 60%, 40%)",  // success green
//   "hsl(210, 80%, 52%)",  // info blue
//   "hsl(38, 92%, 50%)",   // warning yellow
// ];

// interface TopUser {
//   name: string;
//   institution: string;
//   papers: number;
//   credits: number;
//   lastActive: string;
// }

// const topUsers: TopUser[] = [
//   { name: "Dr. Kofi Mensah", institution: "University of Ghana", papers: 12, credits: 340, lastActive: "2 days ago" },
//   { name: "Dr. Amina Bello", institution: "University of Lagos", papers: 9, credits: 280, lastActive: "1 day ago" },
//   { name: "Prof. Chidi Okonkwo", institution: "University of Nigeria", papers: 8, credits: 245, lastActive: "3 days ago" },
//   { name: "Dr. Fatima Bello", institution: "Ahmadu Bello University", papers: 6, credits: 190, lastActive: "5 hours ago" },
//   { name: "Dr. Kwame Asante", institution: "KNUST", papers: 5, credits: 160, lastActive: "1 week ago" },
// ];

// const toolBreakdown = [
//   { tool: "AI Paper Generator", icon: FileText, sessions: 680, credits: 2040, color: "bg-accent" },
//   { tool: "Dataset Analysis", icon: Database, sessions: 310, credits: 930, color: "bg-primary" },
//   { tool: "Instrument Studio", icon: Wrench, sessions: 195, credits: 585, color: "bg-success" },
//   { tool: "Slide Generator", icon: Presentation, sessions: 140, credits: 420, color: "bg-info" },
//   { tool: "AI Research Insights", icon: Brain, sessions: 95, credits: 285, color: "bg-warning" },
// ];

// type FlagStatus = "flagged" | "cleared";

// interface AbuseEntry {
//   user: string;
//   tool: string;
//   creditsUsed: string;
//   flag: FlagStatus;
//   detail: string;
// }

// const initialAbuseEntries: AbuseEntry[] = [
//   { user: "Dr. Amina Bello", tool: "AI Paper Generator", creditsUsed: "120 in 1 hour", flag: "flagged", detail: "Unusual burst of paper generation activity detected." },
//   { user: "Dr. Kwame Asante", tool: "Dataset Analysis", creditsUsed: "85 in 30 min", flag: "flagged", detail: "Rapid consecutive dataset analysis requests." },
//   { user: "Prof. Chidi Okonkwo", tool: "Slide Generator", creditsUsed: "45 in 2 hours", flag: "cleared", detail: "Activity reviewed and confirmed as legitimate batch preparation." },
// ];

// // --- COMPONENT ---

// export default function AdminAIUsage() {
//   const [abuseEntries, setAbuseEntries] = useState<AbuseEntry[]>(initialAbuseEntries);
//   const [search, setSearch] = useState("");
//   const [toolFilter, setToolFilter] = useState("all");
//   const [viewUser, setViewUser] = useState<TopUser | null>(null);
//   const [reviewAbuse, setReviewAbuse] = useState<AbuseEntry | null>(null);
//   const [suspendAbuse, setSuspendAbuse] = useState<AbuseEntry | null>(null);
//   const [adjustCreditsUser, setAdjustCreditsUser] = useState<string | null>(null);
//   const [creditAmount, setCreditAmount] = useState("");
//   const { toast } = useToast();

//   const maxSessions = Math.max(...toolBreakdown.map(t => t.sessions));

//   const handleClearFlag = (entry: AbuseEntry) => {
//     setAbuseEntries(prev => prev.map(e => e.user === entry.user && e.tool === entry.tool ? { ...e, flag: "cleared" } : e));
//     setReviewAbuse(null);
//     toast({ title: "Flag Cleared", description: `${entry.user}'s activity has been marked as cleared.` });
//   };

//   const handleSuspendAccess = (entry: AbuseEntry) => {
//     setSuspendAbuse(null);
//     toast({ title: "AI Access Suspended", description: `AI tool access has been suspended for ${entry.user}.` });
//   };

//   const handleAdjustCredits = () => {
//     if (!adjustCreditsUser || !creditAmount) return;
//     toast({ title: "Credits Adjusted", description: `${creditAmount} credits adjusted for ${adjustCreditsUser}.` });
//     setAdjustCreditsUser(null);
//     setCreditAmount("");
//   };

//   return (
//     <div className="space-y-8">
//       {/* Header */}
//       <div>
//         <h1 className="text-2xl font-bold text-foreground">AI Usage Monitoring</h1>
//         <p className="text-muted-foreground mt-1">Track how AI research tools are being used across the Afrika Scholar platform.</p>
//       </div>

//       {/* SECTION 1 — Platform AI Metrics */}
//       <div>
//         <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Platform AI Metrics</h2>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//           {platformMetrics.map((m) => (
//             <MetricCard key={m.title} {...m} />
//           ))}
//         </div>
//       </div>

//       {/* SECTION 2 — AI Credit Consumption */}
//       <div>
//         <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">AI Credit Consumption</h2>
//         <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//           {creditMetrics.map((m) => (
//             <MetricCard key={m.title} {...m} />
//           ))}
//         </div>
//       </div>

//       {/* SECTION 3 — Monthly AI Usage Chart */}
//       <div className="rounded-xl bg-card border shadow-sm p-6">
//         <h2 className="text-lg font-semibold text-card-foreground mb-1">Monthly AI Tool Usage</h2>
//         <p className="text-sm text-muted-foreground mb-6">Track growth in AI adoption across all tools.</p>
//         <div className="h-[320px]">
//           <ResponsiveContainer width="100%" height="100%">
//             <LineChart data={monthlyUsageData}>
//               <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 90%)" />
//               <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 46%)" />
//               <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 46%)" />
//               <Tooltip
//                 contentStyle={{
//                   backgroundColor: "hsl(0, 0%, 100%)",
//                   border: "1px solid hsl(220, 15%, 90%)",
//                   borderRadius: "8px",
//                   fontSize: "13px",
//                 }}
//               />
//               <Legend wrapperStyle={{ fontSize: "12px" }} />
//               {["AI Paper Generator", "Dataset Analysis", "Instrument Studio", "Slide Generator", "Research Insights"].map((key, i) => (
//                 <Line
//                   key={key}
//                   type="monotone"
//                   dataKey={key}
//                   stroke={chartColors[i]}
//                   strokeWidth={2}
//                   dot={{ r: 3 }}
//                   activeDot={{ r: 5 }}
//                 />
//               ))}
//             </LineChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       {/* SECTION 4 — Top AI Users */}
//       <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
//         <div className="p-4 border-b flex items-center justify-between flex-wrap gap-3">
//           <h2 className="text-lg font-semibold text-card-foreground">Top AI Users</h2>
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input placeholder="Search users..." className="pl-9 w-56" value={search} onChange={e => setSearch(e.target.value)} />
//           </div>
//         </div>
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>User Name</TableHead>
//               <TableHead>Institution</TableHead>
//               <TableHead>AI Papers</TableHead>
//               <TableHead>Credits Used</TableHead>
//               <TableHead>Last Activity</TableHead>
//               <TableHead className="text-right">Actions</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {topUsers
//               .filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.institution.toLowerCase().includes(search.toLowerCase()))
//               .map((u) => (
//                 <TableRow key={u.name}>
//                   <TableCell className="font-medium">{u.name}</TableCell>
//                   <TableCell className="text-muted-foreground">{u.institution}</TableCell>
//                   <TableCell>{u.papers} papers</TableCell>
//                   <TableCell>{u.credits} credits</TableCell>
//                   <TableCell className="text-muted-foreground">{u.lastActive}</TableCell>
//                   <TableCell className="text-right">
//                     <Button variant="ghost-accent" size="sm" onClick={() => setViewUser(u)}>View Profile</Button>
//                   </TableCell>
//                 </TableRow>
//               ))}
//           </TableBody>
//         </Table>
//       </div>

//       {/* SECTION 5 — Tool Breakdown */}
//       <div>
//         <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">AI Tool Breakdown</h2>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {toolBreakdown.map((t) => {
//             const Icon = t.icon;
//             const pct = Math.round((t.sessions / maxSessions) * 100);
//             return (
//               <div key={t.tool} className="rounded-xl bg-card border shadow-sm p-5 animate-fade-in">
//                 <div className="flex items-start gap-3">
//                   <div className={`h-10 w-10 rounded-lg ${t.color}/10 flex items-center justify-center`}>
//                     <Icon className={`h-5 w-5 ${t.color === "bg-accent" ? "text-accent" : t.color === "bg-primary" ? "text-primary" : t.color === "bg-success" ? "text-success" : t.color === "bg-info" ? "text-info" : "text-warning"}`} />
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <p className="text-sm font-semibold text-card-foreground">{t.tool}</p>
//                     <p className="text-2xl font-bold text-card-foreground mt-1">{t.sessions.toLocaleString()}</p>
//                     <p className="text-xs text-muted-foreground">sessions · {t.credits.toLocaleString()} credits</p>
//                     <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
//                       <div
//                         className={`h-full rounded-full ${t.color === "bg-accent" ? "bg-accent" : t.color === "bg-primary" ? "bg-primary" : t.color === "bg-success" ? "bg-success" : t.color === "bg-info" ? "bg-info" : "bg-warning"}`}
//                         style={{ width: `${pct}%` }}
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>

//       {/* SECTION 6 — Abuse Detection */}
//       <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
//         <div className="p-4 border-b flex items-center justify-between flex-wrap gap-3">
//           <div className="flex items-center gap-2">
//             <ShieldAlert className="h-5 w-5 text-destructive" />
//             <h2 className="text-lg font-semibold text-card-foreground">Abuse Detection</h2>
//           </div>
//           <Select value={toolFilter} onValueChange={setToolFilter}>
//             <SelectTrigger className="w-48"><SelectValue placeholder="Filter by tool" /></SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Tools</SelectItem>
//               <SelectItem value="AI Paper Generator">AI Paper Generator</SelectItem>
//               <SelectItem value="Dataset Analysis">Dataset Analysis</SelectItem>
//               <SelectItem value="Slide Generator">Slide Generator</SelectItem>
//             </SelectContent>
//           </Select>
//         </div>
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>User</TableHead>
//               <TableHead>Tool Used</TableHead>
//               <TableHead>Credits Used</TableHead>
//               <TableHead>Flag Status</TableHead>
//               <TableHead className="text-right">Actions</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {abuseEntries
//               .filter(e => toolFilter === "all" || e.tool === toolFilter)
//               .map((e, i) => (
//                 <TableRow key={i}>
//                   <TableCell className="font-medium">{e.user}</TableCell>
//                   <TableCell>{e.tool}</TableCell>
//                   <TableCell className="text-destructive font-medium">{e.creditsUsed}</TableCell>
//                   <TableCell><StatusBadge status={e.flag} /></TableCell>
//                   <TableCell className="text-right">
//                     <div className="flex justify-end gap-1">
//                       <Button variant="ghost-accent" size="sm" onClick={() => setReviewAbuse(e)}>Review</Button>
//                       <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setSuspendAbuse(e)}>Suspend AI</Button>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               ))}
//           </TableBody>
//         </Table>
//       </div>

//       {/* SECTION 7 — Admin Actions */}
//       <div className="rounded-xl bg-card border shadow-sm p-6">
//         <h2 className="text-lg font-semibold text-card-foreground mb-4">Admin Actions</h2>
//         <div className="flex flex-wrap gap-3">
//           <Button variant="accent" onClick={() => setAdjustCreditsUser("")}>
//             <UserCog className="h-4 w-4 mr-2" /> Adjust User Credits
//           </Button>
//           <Button variant="outline" onClick={() => toast({ title: "Coming Soon", description: "Bulk AI access management will be available soon." })}>
//             <Ban className="h-4 w-4 mr-2" /> Disable AI Access
//           </Button>
//           <Button variant="outline" onClick={() => toast({ title: "Coming Soon", description: "Detailed usage logs export will be available soon." })}>
//             <ClipboardList className="h-4 w-4 mr-2" /> View Detailed Usage Logs
//           </Button>
//         </div>
//       </div>

//       {/* View User Dialog */}
//       <Dialog open={!!viewUser} onOpenChange={() => setViewUser(null)}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>{viewUser?.name}</DialogTitle>
//             <DialogDescription>{viewUser?.institution}</DialogDescription>
//           </DialogHeader>
//           <div className="space-y-4 py-2">
//             <div className="grid grid-cols-2 gap-4 text-sm">
//               <div><span className="text-muted-foreground">AI Papers:</span> <span className="font-medium">{viewUser?.papers}</span></div>
//               <div><span className="text-muted-foreground">Credits Used:</span> <span className="font-medium">{viewUser?.credits}</span></div>
//               <div><span className="text-muted-foreground">Last Active:</span> <span className="font-medium">{viewUser?.lastActive}</span></div>
//             </div>
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => { setViewUser(null); setAdjustCreditsUser(viewUser?.name || ""); }}>Adjust Credits</Button>
//             <Button variant="accent" onClick={() => setViewUser(null)}>Close</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* Review Abuse Dialog */}
//       <Dialog open={!!reviewAbuse} onOpenChange={() => setReviewAbuse(null)}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Review — {reviewAbuse?.user}</DialogTitle>
//             <DialogDescription>Flagged activity on {reviewAbuse?.tool}</DialogDescription>
//           </DialogHeader>
//           <div className="space-y-3 py-2 text-sm">
//             <div className="grid grid-cols-2 gap-3">
//               <div><span className="text-muted-foreground">Tool:</span> <span className="font-medium">{reviewAbuse?.tool}</span></div>
//               <div><span className="text-muted-foreground">Credits:</span> <span className="font-medium text-destructive">{reviewAbuse?.creditsUsed}</span></div>
//               <div><span className="text-muted-foreground">Status:</span> {reviewAbuse && <StatusBadge status={reviewAbuse.flag} />}</div>
//             </div>
//             <div className="rounded-lg bg-muted/50 p-3 mt-2">
//               <p className="text-sm text-muted-foreground">{reviewAbuse?.detail}</p>
//             </div>
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => reviewAbuse && handleClearFlag(reviewAbuse)}>Clear Flag</Button>
//             <Button variant="accent" onClick={() => setReviewAbuse(null)}>Close</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* Suspend AI Access Confirmation */}
//       <AlertDialog open={!!suspendAbuse} onOpenChange={() => setSuspendAbuse(null)}>
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Suspend AI Access for {suspendAbuse?.user}?</AlertDialogTitle>
//             <AlertDialogDescription>
//               This will revoke {suspendAbuse?.user}'s access to all AI tools on the platform. This can be reversed later.
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel>Cancel</AlertDialogCancel>
//             <AlertDialogAction onClick={() => suspendAbuse && handleSuspendAccess(suspendAbuse)}>Suspend AI Access</AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>

//       {/* Adjust Credits Dialog */}
//       <Dialog open={adjustCreditsUser !== null} onOpenChange={() => { setAdjustCreditsUser(null); setCreditAmount(""); }}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Adjust User Credits</DialogTitle>
//             <DialogDescription>Enter the user name and credit amount to adjust.</DialogDescription>
//           </DialogHeader>
//           <div className="space-y-4 py-2">
//             <div>
//               <Label>User Name</Label>
//               <Input className="mt-1" placeholder="e.g. Dr. Kofi Mensah" value={adjustCreditsUser || ""} onChange={e => setAdjustCreditsUser(e.target.value)} />
//             </div>
//             <div>
//               <Label>Credit Amount</Label>
//               <Input className="mt-1" type="number" placeholder="e.g. 50" value={creditAmount} onChange={e => setCreditAmount(e.target.value)} />
//               <p className="text-xs text-muted-foreground mt-1">Use negative values to deduct credits.</p>
//             </div>
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => { setAdjustCreditsUser(null); setCreditAmount(""); }}>Cancel</Button>
//             <Button variant="accent" onClick={handleAdjustCredits} disabled={!adjustCreditsUser || !creditAmount}>Apply</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  FileText, Database, Wrench, Brain, Coins, CreditCard, TrendingUp,
  Search, ShieldAlert, Ban, RefreshCw, Loader2, AlertTriangle,
  CheckCircle2, Clock, XCircle, Users, BarChart3, Calendar,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

// ─── CONFIG ───────────────────────────────────────────────────────────────────

const API = import.meta.env.VITE_NODE_API_URL;

const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("as_token")}`,
  "Content-Type": "application/json",
});

// ─── TYPES ────────────────────────────────────────────────────────────────────

type SubStatus    = "trialing" | "active" | "expired" | "cancelled";
type PaystackStat = "pending" | "success" | "failed" | "abandoned";
type PlanType     = "starter" | "researcher" | "institutional";

interface Subscription {
  _id: string;
  userId: string | { _id: string; name?: string; email?: string };
  email: string;
  plan: PlanType;
  status: SubStatus;

  // Credits
  paperCreditsUsed:     number;
  paperCreditsTotal:    number;
  datasetCreditsUsed:   number;
  datasetCreditsTotal:  number;
  analysisCreditsUsed:  number;
  analysisCreditsTotal: number;

  // Billing
  billingCycle:       string;
  currentPeriodStart: string;
  currentPeriodEnd:   string;

  // Paystack
  paystackReference?: string | null;
  paystackStatus:     PaystackStat;
  webhookData?:       any;

  createdAt: string;
  updatedAt: string;
}

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchAllSubscriptions(): Promise<Subscription[]> {
  const res = await fetch(`${API}/api/subscription/subscriptions/all`, {
    headers: authHeader(),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} – ${await res.text()}`);
  const data = await res.json();

  if (import.meta.env.DEV) console.log("[AdminAIUsage] GET subscriptions/all →", data);

  if (Array.isArray(data)) return data;
  for (const key of ["subscriptions", "data", "results", "users"]) {
    if (Array.isArray(data[key])) return data[key];
  }
  if (data._id) return [data];
  return [];
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function fmt(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function fmtFull(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString();
}

function creditPct(used: number, total: number) {
  if (!total) return 0;
  return Math.min(100, Math.round((used / total) * 100));
}

function totalCreditsUsed(s: Subscription) {
  return s.paperCreditsUsed + s.datasetCreditsUsed + s.analysisCreditsUsed;
}

function totalCreditsTotal(s: Subscription) {
  return s.paperCreditsTotal + s.datasetCreditsTotal + s.analysisCreditsTotal;
}

function getUserEmail(userId: Subscription["userId"], fallback: string) {
  if (!userId) return fallback;
  if (typeof userId === "object") return userId.email || userId.name || userId._id;
  return fallback;
}

const PLAN_COLORS: Record<PlanType, string> = {
  starter:       "bg-blue-100 text-blue-700 border-blue-200",
  researcher:    "bg-purple-100 text-purple-700 border-purple-200",
  institutional: "bg-amber-100 text-amber-700 border-amber-200",
};

function PlanBadge({ plan }: { plan: PlanType }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${PLAN_COLORS[plan] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
      {plan}
    </span>
  );
}

function PaystackBadge({ status }: { status: PaystackStat }) {
  const map: Record<PaystackStat, string> = {
    success:   "bg-green-100 text-green-700 border-green-200",
    pending:   "bg-yellow-100 text-yellow-700 border-yellow-200",
    failed:    "bg-red-100 text-red-700 border-red-200",
    abandoned: "bg-gray-100 text-gray-500 border-gray-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${map[status]}`}>
      {status}
    </span>
  );
}

function CreditBar({ used, total, color }: { used: number; total: number; color: string }) {
  const pct = creditPct(used, total);
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{used}/{total}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) {
  if (!value) return null;
  return (
    <div>
      <span className="text-muted-foreground">{label}: </span>
      <span className={`font-medium ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}

// ─── CHART HELPERS ────────────────────────────────────────────────────────────

/** Build monthly usage data from real subscriptions */
function buildMonthlyChart(subs: Subscription[]) {
  const months: Record<string, { month: string; Starter: number; Researcher: number; Institutional: number }> = {};

  subs.forEach(s => {
    const d   = new Date(s.createdAt);
    const key = d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
    if (!months[key]) months[key] = { month: key, Starter: 0, Researcher: 0, Institutional: 0 };
    const planKey = s.plan.charAt(0).toUpperCase() + s.plan.slice(1) as "Starter" | "Researcher" | "Institutional";
    months[key][planKey] = (months[key][planKey] ?? 0) + 1;
  });

  return Object.values(months).slice(-6); // last 6 months
}

const chartColors = [
  "hsl(237, 58%, 46%)",
  "hsl(271, 55%, 52%)",
  "hsl(38, 92%, 50%)",
];

// ─── MAIN ─────────────────────────────────────────────────────────────────────

export default function AdminAIUsage() {
  const { toast } = useToast();

  const [subs, setSubs]             = useState<Subscription[]>([]);
  const [loading, setLoading]       = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [search, setSearch]         = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statFilter, setStatFilter] = useState("all");

  const [viewSub, setViewSub]           = useState<Subscription | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<Subscription | null>(null);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadSubs = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      setSubs(await fetchAllSubscriptions());
    } catch (e: any) {
      const msg = e.message || "Failed to load subscriptions.";
      setFetchError(msg);
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadSubs(); }, [loadSubs]);

  // ── Stats ─────────────────────────────────────────────────────────────────
  const activeCount      = subs.filter(s => s.status === "active").length;
  const trialingCount    = subs.filter(s => s.status === "trialing").length;
  const expiredCount     = subs.filter(s => s.status === "expired" || s.status === "cancelled").length;
  const starterCount     = subs.filter(s => s.plan === "starter").length;
  const researcherCount  = subs.filter(s => s.plan === "researcher").length;
  const institutionalCnt = subs.filter(s => s.plan === "institutional").length;

  const totalPaperUsed    = subs.reduce((a, s) => a + s.paperCreditsUsed, 0);
  const totalDatasetUsed  = subs.reduce((a, s) => a + s.datasetCreditsUsed, 0);
  const totalAnalysisUsed = subs.reduce((a, s) => a + s.analysisCreditsUsed, 0);
  const totalCredUsed     = totalPaperUsed + totalDatasetUsed + totalAnalysisUsed;
  const totalCredTotal    = subs.reduce((a, s) => a + totalCreditsTotal(s), 0);
  const utilizationPct    = totalCredTotal ? Math.round((totalCredUsed / totalCredTotal) * 100) : 0;

  // Top users by total credits used
  const topUsers = [...subs]
    .sort((a, b) => totalCreditsUsed(b) - totalCreditsUsed(a))
    .slice(0, 5);

  // Chart data
  const chartData = buildMonthlyChart(subs);

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = subs.filter(s => {
    const q = search.toLowerCase();
    const matchSearch =
      s.email.toLowerCase().includes(q) ||
      (s.paystackReference ?? "").toLowerCase().includes(q) ||
      (typeof s.userId === "object" ? s.userId?.name ?? "" : "").toLowerCase().includes(q);
    const matchPlan = planFilter === "all" || s.plan === planFilter;
    const matchStat = statFilter === "all" || s.status === statFilter;
    return matchSearch && matchPlan && matchStat;
  });

  // ── Suspend (optimistic) ──────────────────────────────────────────────────
  const handleSuspend = (sub: Subscription) => {
    setSubs(prev =>
      prev.map(s => s._id === sub._id ? { ...s, status: "cancelled" as SubStatus } : s)
    );
    if (viewSub?._id === sub._id) setViewSub(prev => prev ? { ...prev, status: "cancelled" } : null);
    setSuspendTarget(null);
    toast({
      title: "Subscription Cancelled",
      description: `${sub.email}'s ${sub.plan} subscription has been cancelled.`,
    });
  };

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Usage Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Track subscriptions, credit consumption and AI tool usage across Afrika Scholar.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadSubs} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {/* Error Banner */}
      {fetchError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Failed to load subscriptions</p>
            <p className="text-xs mt-0.5 font-mono">{fetchError}</p>
          </div>
        </div>
      )}

      {/* ── SECTION 1 — Subscription Metrics ── */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Subscription Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Total Subscribers", value: subs.length, icon: Users, desc: "all time", iconClass: "text-primary", bgClass: "bg-primary/10" },
            { title: "Active", value: activeCount, icon: CheckCircle2, desc: "paid & running", iconClass: "text-success", bgClass: "bg-success/10" },
            { title: "Trialing", value: trialingCount, icon: Clock, desc: "in trial period", iconClass: "text-warning", bgClass: "bg-warning/10" },
            { title: "Expired / Cancelled", value: expiredCount, icon: XCircle, desc: "inactive", iconClass: "text-destructive", bgClass: "bg-destructive/10" },
          ].map(({ title, value, icon: Icon, desc, iconClass, bgClass }) => (
            <Card key={title} className="group hover:shadow-md transition-all duration-200">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{title}</p>
                    {loading
                      ? <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                      : <p className="text-2xl font-bold text-card-foreground">{value}</p>}
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-success" />
                      <span className="text-xs text-muted-foreground">{desc}</span>
                    </div>
                  </div>
                  <div className={`h-10 w-10 rounded-lg ${bgClass} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${iconClass}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* ── SECTION 2 — Plan Breakdown ── */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Plan Distribution
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { plan: "Starter",       count: starterCount,     icon: FileText,  color: "text-blue-600",   bg: "bg-blue-50",   bar: "bg-blue-500" },
            { plan: "Researcher",    count: researcherCount,  icon: Brain,     color: "text-purple-600", bg: "bg-purple-50", bar: "bg-purple-500" },
            { plan: "Institutional", count: institutionalCnt, icon: Database,  color: "text-amber-600",  bg: "bg-amber-50",  bar: "bg-amber-500" },
          ].map(({ plan, count, icon: Icon, color, bg, bar }) => {
            const pct = subs.length ? Math.round((count / subs.length) * 100) : 0;
            return (
              <Card key={plan}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-card-foreground">{plan}</p>
                      <p className="text-2xl font-bold text-card-foreground mt-0.5">
                        {loading ? "—" : count}
                      </p>
                      <p className="text-xs text-muted-foreground">{pct}% of subscribers</p>
                      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ── SECTION 3 — Credit Consumption ── */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          AI Credit Consumption
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Total Credits Used", value: loading ? "—" : totalCredUsed.toLocaleString(), icon: Coins, desc: "across all users", iconClass: "text-primary", bg: "bg-primary/10" },
            { title: "Paper Credits Used", value: loading ? "—" : totalPaperUsed.toLocaleString(), icon: FileText, desc: "AI paper generation", iconClass: "text-accent", bg: "bg-accent/10" },
            { title: "Dataset Credits", value: loading ? "—" : totalDatasetUsed.toLocaleString(), icon: Database, desc: "dataset analysis", iconClass: "text-info", bg: "bg-info/10" },
            { title: "Utilization", value: loading ? "—" : `${utilizationPct}%`, icon: BarChart3, desc: "of all allocated credits", iconClass: "text-success", bg: "bg-success/10" },
          ].map(({ title, value, icon: Icon, desc, iconClass, bg }) => (
            <Card key={title} className="group hover:shadow-md transition-all duration-200">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{title}</p>
                    <p className="text-2xl font-bold text-card-foreground">{value}</p>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-success" />
                      <span className="text-xs text-muted-foreground">{desc}</span>
                    </div>
                  </div>
                  <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${iconClass}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* ── SECTION 4 — Monthly Growth Chart ── */}
      {!loading && chartData.length > 0 && (
        <div className="rounded-xl bg-card border shadow-sm p-6">
          <h2 className="text-lg font-semibold text-card-foreground mb-1">Monthly Subscription Growth</h2>
          <p className="text-sm text-muted-foreground mb-6">New subscriptions by plan per month.</p>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(220,10%,46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220,10%,46%)" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0,0%,100%)",
                    border: "1px solid hsl(220,15%,90%)",
                    borderRadius: "8px",
                    fontSize: "13px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {["Starter", "Researcher", "Institutional"].map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={chartColors[i]}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── SECTION 5 — Top Users by Credit Usage ── */}
      <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-lg font-semibold text-card-foreground">Top Subscribers by Credit Usage</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Paper Credits</TableHead>
              <TableHead>Dataset Credits</TableHead>
              <TableHead>Analysis Credits</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : topUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {fetchError ? "⚠ API error — see banner above." : "No data yet."}
                </TableCell>
              </TableRow>
            ) : topUsers.map(s => (
              <TableRow key={s._id}>
                <TableCell className="text-sm font-medium max-w-[180px] truncate" title={s.email}>
                  {s.email}
                </TableCell>
                <TableCell><PlanBadge plan={s.plan} /></TableCell>
                <TableCell><StatusBadge status={s.status as any} /></TableCell>
                <TableCell className="w-32">
                  <CreditBar used={s.paperCreditsUsed} total={s.paperCreditsTotal} color="bg-blue-500" />
                </TableCell>
                <TableCell className="w-32">
                  <CreditBar used={s.datasetCreditsUsed} total={s.datasetCreditsTotal} color="bg-purple-500" />
                </TableCell>
                <TableCell className="w-32">
                  <CreditBar used={s.analysisCreditsUsed} total={s.analysisCreditsTotal} color="bg-amber-500" />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" className="text-accent"
                    onClick={() => setViewSub(s)}>
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ── SECTION 6 — All Subscriptions Table ── */}
      <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-lg font-semibold text-card-foreground">All Subscriptions</h2>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search email or reference…"
                className="pl-9 w-64"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Plan" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plans</SelectItem>
                <SelectItem value="starter">Starter</SelectItem>
                <SelectItem value="researcher">Researcher</SelectItem>
                <SelectItem value="institutional">Institutional</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statFilter} onValueChange={setStatFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="trialing">Trialing</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Paystack</TableHead>
              <TableHead>Billing Cycle</TableHead>
              <TableHead>Period End</TableHead>
              <TableHead>Credits Used</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  {fetchError ? "⚠ API error — see banner above." : "No records found."}
                </TableCell>
              </TableRow>
            ) : filtered.map(s => (
              <TableRow key={s._id}>
                <TableCell className="text-sm font-medium max-w-[160px] truncate" title={s.email}>
                  {s.email}
                </TableCell>
                <TableCell><PlanBadge plan={s.plan} /></TableCell>
                <TableCell><StatusBadge status={s.status as any} /></TableCell>
                <TableCell><PaystackBadge status={s.paystackStatus} /></TableCell>
                <TableCell className="text-muted-foreground text-sm capitalize">{s.billingCycle}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{fmt(s.currentPeriodEnd)}</TableCell>
                <TableCell className="text-sm">
                  {totalCreditsUsed(s)}/{totalCreditsTotal(s)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" className="text-accent"
                      onClick={() => setViewSub(s)}>
                      View
                    </Button>
                    {s.status !== "cancelled" && s.status !== "expired" && (
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
                        onClick={() => setSuspendTarget(s)}>
                        <Ban className="h-3.5 w-3.5 mr-1" /> Cancel
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ── VIEW DIALOG ──────────────────────────────────────────── */}
      <Dialog open={!!viewSub} onOpenChange={() => setViewSub(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{viewSub?.email}</DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              {viewSub && <PlanBadge plan={viewSub.plan} />}
              {viewSub && <StatusBadge status={viewSub.status as any} />}
              {viewSub && <PaystackBadge status={viewSub.paystackStatus} />}
            </DialogDescription>
          </DialogHeader>

          {viewSub && (
            <div className="space-y-5 text-sm">

              {/* Account */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Account</p>
                <div className="grid grid-cols-2 gap-2">
                  <InfoRow label="Email"         value={viewSub.email} />
                  <InfoRow label="User ID"       value={typeof viewSub.userId === "object" ? viewSub.userId?._id : viewSub.userId} mono />
                  <InfoRow label="Billing Cycle" value={viewSub.billingCycle} />
                  <InfoRow label="Paystack Ref"  value={viewSub.paystackReference} mono />
                </div>
              </div>

              {/* Period */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Billing Period</p>
                <div className="grid grid-cols-2 gap-2">
                  <InfoRow label="Period Start" value={fmtFull(viewSub.currentPeriodStart)} />
                  <InfoRow label="Period End"   value={fmtFull(viewSub.currentPeriodEnd)} />
                  <InfoRow label="Created"      value={fmtFull(viewSub.createdAt)} />
                  <InfoRow label="Updated"      value={fmtFull(viewSub.updatedAt)} />
                </div>
              </div>

              {/* Credits */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Credit Usage</p>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Paper Credits</p>
                    <CreditBar used={viewSub.paperCreditsUsed} total={viewSub.paperCreditsTotal} color="bg-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Dataset Credits</p>
                    <CreditBar used={viewSub.datasetCreditsUsed} total={viewSub.datasetCreditsTotal} color="bg-purple-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Analysis Credits</p>
                    <CreditBar used={viewSub.analysisCreditsUsed} total={viewSub.analysisCreditsTotal} color="bg-amber-500" />
                  </div>
                </div>
              </div>

              {/* Webhook */}
              {viewSub.webhookData && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Webhook Data</p>
                  <pre className="bg-muted/40 rounded-lg p-3 text-xs overflow-auto max-h-36">
                    {JSON.stringify(viewSub.webhookData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex-wrap gap-2 pt-2">
            {viewSub && viewSub.status !== "cancelled" && viewSub.status !== "expired" && (
              <Button
                variant="outline"
                className="text-destructive border-destructive/40"
                onClick={() => { setSuspendTarget(viewSub); setViewSub(null); }}
              >
                <Ban className="h-4 w-4 mr-1" /> Cancel Subscription
              </Button>
            )}
            <Button variant="outline" onClick={() => setViewSub(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── CANCEL CONFIRM ────────────────────────────────────────── */}
      <AlertDialog open={!!suspendTarget} onOpenChange={() => setSuspendTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              Cancel <strong>{suspendTarget?.email}</strong>'s{" "}
              <strong className="capitalize">{suspendTarget?.plan}</strong> subscription?
              They will lose AI tool access at the end of their current billing period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Active</AlertDialogCancel>
            <AlertDialogAction onClick={() => suspendTarget && handleSuspend(suspendTarget)}>
              Cancel Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
