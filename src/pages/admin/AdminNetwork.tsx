import { useState, useEffect, useCallback } from "react";
import {
  Network, Users, Handshake, Briefcase, FileText, Eye, Ban, Flag, XCircle,
  CheckCircle2, Search, TrendingUp, Clock, Target, BarChart3, Trash2,
  ShieldCheck, Timer, AlertTriangle, Link2, RefreshCw, Loader2, BookOpen,
  GraduationCap, Globe, FlaskConical,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";

// ─── CONFIG ───────────────────────────────────────────────────────────────────

const API = import.meta.env.VITE_NODE_API_URL;

const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("as_token")}`,
  "Content-Type": "application/json",
});

// ─── TYPES ────────────────────────────────────────────────────────────────────

type NetworkStatus = "pending" | "approved" | "rejected" | "active";

interface NetworkMember {
  _id: string;
  submissionId: string;

  // Personal
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;

  // Academic
  highestDegree?: string;
  institution?: string;
  fieldOfStudy?: string;
  graduationYear?: string;

  // Interests
  teachingInterest?: boolean;
  researchInterest?: boolean;
  peerReviewInterest?: boolean;
  curriculumInterest?: boolean;
  disciplines?: string;

  // Experience
  hasPublications?: string;
  researchAreas?: string;
  motivation?: string;

  // Meta
  submittedBy?: { _id: string; name?: string; email?: string } | string;
  status: NetworkStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── API CALLS ────────────────────────────────────────────────────────────────

async function fetchAllNetworkMembers(): Promise<NetworkMember[]> {
  const res = await fetch(`${API}/api/network`, { headers: authHeader() });
  if (!res.ok) throw new Error(`HTTP ${res.status} – ${await res.text()}`);
  const data = await res.json();

  // Log raw response in dev so you can see the exact shape
  if (import.meta.env.DEV) console.log("[AdminNetwork] GET /api/network →", data);

  // Handle every common controller response shape
  if (Array.isArray(data)) return data;
  for (const key of ["applications", "networks", "members", "network", "data", "results"]) {
    if (Array.isArray(data[key])) return data[key];
  }
  // Last resort: if the object itself looks like a single member, wrap it
  if (data._id) return [data];
  return [];
}

async function patchNetworkStatus(id: string, status: NetworkStatus): Promise<NetworkMember> {
  const res = await fetch(`${API}/api/network/${id}/status`, {
    method: "PATCH",
    headers: authHeader(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  if (import.meta.env.DEV) console.log("[AdminNetwork] PATCH status →", data);
  // Handle { member }, { network }, { application }, { data }, or plain object
  for (const key of ["member", "network", "application", "data"]) {
    if (data[key]?._id) return data[key];
  }
  return data;
}

async function deleteNetworkMember(id: string): Promise<void> {
  const res = await fetch(`${API}/api/network/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function fullName(m: NetworkMember) {
  return `${m.firstName} ${m.lastName}`;
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <span className="text-muted-foreground">{label}: </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function InterestBadges({ member }: { member: NetworkMember }) {
  const interests = [
    member.teachingInterest   && "Teaching",
    member.researchInterest   && "Research",
    member.peerReviewInterest && "Peer Review",
    member.curriculumInterest && "Curriculum",
  ].filter(Boolean) as string[];

  if (!interests.length)
    return <span className="text-muted-foreground text-sm">None specified</span>;

  return (
    <div className="flex flex-wrap gap-1">
      {interests.map(i => (
        <Badge key={i} variant="secondary" className="text-xs">{i}</Badge>
      ))}
    </div>
  );
}

function MetricCard({
  title, value, icon: Icon, desc, loading,
}: {
  title: string; value: number; icon: React.ElementType; desc?: string; loading?: boolean;
}) {
  return (
    <Card className="group hover:shadow-md transition-all duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            {loading
              ? <div className="h-8 w-16 bg-muted animate-pulse rounded" />
              : <p className="text-2xl font-bold text-card-foreground">{value}</p>}
            {desc && (
              <div className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-success" />
                <span className="text-xs text-muted-foreground">{desc}</span>
              </div>
            )}
          </div>
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

export default function AdminNetwork() {
  const { toast } = useToast();

  const [members, setMembers]             = useState<NetworkMember[]>([]);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [fetchError, setFetchError]       = useState<string | null>(null);

  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab]       = useState("all");

  const [viewMember, setViewMember]       = useState<NetworkMember | null>(null);
  const [viewTab, setViewTab]             = useState("personal");
  const [confirmAction, setConfirmAction] = useState<{
    label: string; description: string; onConfirm: () => void;
  } | null>(null);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadMembers = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      setMembers(await fetchAllNetworkMembers());
    } catch (e: any) {
      const msg = e.message || "Failed to load network members.";
      setFetchError(msg);
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = {
    total:    members.length,
    active:   members.filter(m => m.status === "active").length,
    pending:  members.filter(m => m.status === "pending").length,
    approved: members.filter(m => m.status === "approved").length,
    rejected: members.filter(m => m.status === "rejected").length,
  };

  // Interest analytics
  const researchCount  = members.filter(m => m.researchInterest).length;
  const teachingCount  = members.filter(m => m.teachingInterest).length;
  const peerRevCount   = members.filter(m => m.peerReviewInterest).length;
  const topField       = (() => {
    const counts: Record<string, number> = {};
    members.forEach(m => {
      if (m.fieldOfStudy) counts[m.fieldOfStudy] = (counts[m.fieldOfStudy] ?? 0) + 1;
    });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return top ? top[0] : "—";
  })();

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = members.filter(m => {
    const q = search.toLowerCase();
    const name = fullName(m).toLowerCase();
    const matchSearch =
      name.includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.submissionId.toLowerCase().includes(q) ||
      (m.country ?? "").toLowerCase().includes(q) ||
      (m.institution ?? "").toLowerCase().includes(q) ||
      (m.fieldOfStudy ?? "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    const matchTab =
      activeTab === "all" ||
      activeTab === "approvals" ||
      (activeTab === "research"   && m.researchInterest) ||
      (activeTab === "teaching"   && m.teachingInterest) ||
      (activeTab === "peerreview" && m.peerReviewInterest);
    return matchSearch && matchStatus && matchTab;
  });

  const pendingList = members.filter(m => m.status === "pending");

  // ── Actions ───────────────────────────────────────────────────────────────
  const changeStatus = async (member: NetworkMember, newStatus: NetworkStatus) => {
    setActionLoading(true);
    try {
      const updated = await patchNetworkStatus(member._id, newStatus);
      setMembers(prev => prev.map(m => m._id === member._id ? { ...m, ...updated } : m));
      if (viewMember?._id === member._id)
        setViewMember(prev => prev ? { ...prev, ...updated } : null);
      toast({ title: "Updated", description: `${member.submissionId} → ${newStatus}` });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const removeMember = async (member: NetworkMember) => {
    setActionLoading(true);
    try {
      await deleteNetworkMember(member._id);
      setMembers(prev => prev.filter(m => m._id !== member._id));
      if (viewMember?._id === member._id) setViewMember(null);
      toast({ title: "Removed", description: `${member.submissionId} has been removed.` });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const confirm = (label: string, description: string, onConfirm: () => void) =>
    setConfirmAction({ label, description, onConfirm });

  const approveReq  = (m: NetworkMember) =>
    confirm("Approve Member", `Approve ${m.submissionId} and set status to approved?`, () => changeStatus(m, "approved"));
  const activateReq = (m: NetworkMember) =>
    confirm("Activate Member", `Activate ${m.submissionId}?`, () => changeStatus(m, "active"));
  const rejectReq   = (m: NetworkMember) =>
    confirm("Reject Member", `Reject ${m.submissionId}?`, () => changeStatus(m, "rejected"));
  const removeReq   = (m: NetworkMember) =>
    confirm("Remove Member", `Permanently remove ${m.submissionId} from the network?`, () => removeMember(m));

  // ── Row ───────────────────────────────────────────────────────────────────
  const renderRow = (m: NetworkMember) => (
    <TableRow key={m._id}>
      <TableCell className="font-mono text-sm font-medium">{m.submissionId}</TableCell>
      <TableCell className="font-medium">{fullName(m)}</TableCell>
      <TableCell className="text-muted-foreground text-sm">{m.email}</TableCell>
      <TableCell className="text-muted-foreground text-sm">{m.institution || "—"}</TableCell>
      <TableCell className="text-muted-foreground text-sm">{m.country || "—"}</TableCell>
      <TableCell><StatusBadge status={m.status} /></TableCell>
      <TableCell className="text-muted-foreground text-sm">{fmt(m.createdAt)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-1 flex-wrap">
          <Button variant="ghost" size="sm" className="text-accent"
            onClick={() => { setViewMember(m); setViewTab("personal"); }}>
            <Eye className="h-3.5 w-3.5 mr-1" /> View
          </Button>

          {m.status === "pending" && (
            <>
              <Button variant="ghost" size="sm" className="text-success hover:text-success"
                disabled={actionLoading} onClick={() => approveReq(m)}>
                <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Approve
              </Button>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
                disabled={actionLoading} onClick={() => rejectReq(m)}>
                <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
              </Button>
            </>
          )}

          {m.status === "approved" && (
            <Button variant="ghost" size="sm" className="text-success hover:text-success"
              disabled={actionLoading} onClick={() => activateReq(m)}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Activate
            </Button>
          )}

          {(m.status === "active" || m.status === "approved") && (
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
              disabled={actionLoading} onClick={() => rejectReq(m)}>
              <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
            </Button>
          )}

          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
            disabled={actionLoading} onClick={() => removeReq(m)}>
            <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );

  const TableShell = ({ rows }: { rows: NetworkMember[] }) => (
    <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Submission ID</TableHead>
            <TableHead>Full Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Institution</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Submitted</TableHead>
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
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                {fetchError ? "⚠ API error — see banner above." : "No records found."}
              </TableCell>
            </TableRow>
          ) : rows.map(renderRow)}
        </TableBody>
      </Table>
    </div>
  );

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Network Management</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage all network member applications on Afrika Scholar.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadMembers} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {/* Fetch error banner */}
      {fetchError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Failed to load data</p>
            <p className="text-xs mt-0.5 font-mono">{fetchError}</p>
            <p className="text-xs mt-1 text-muted-foreground">
              Check your browser console (F12) for the exact API response shape.
            </p>
          </div>
        </div>
      )}

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Members"   value={stats.total}    icon={Users}         loading={loading} desc="all time" />
        <MetricCard title="Active Members"  value={stats.active}   icon={Network}       loading={loading} desc="in network" />
        <MetricCard title="Pending Review"  value={stats.pending}  icon={AlertTriangle} loading={loading} desc="awaiting action" />
        <MetricCard title="Approved"        value={stats.approved} icon={CheckCircle2}  loading={loading} desc="ready to activate" />
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center">
                <FlaskConical className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Research Interest</p>
                <p className="text-xl font-bold text-card-foreground">
                  {loading ? "—" : researchCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Teaching Interest</p>
                <p className="text-xl font-bold text-card-foreground">
                  {loading ? "—" : teachingCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Top Field</p>
                <p className="text-xl font-bold text-card-foreground truncate max-w-[120px]" title={topField}>
                  {loading ? "—" : topField}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <Globe className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Peer Reviewers</p>
                <p className="text-xl font-bold text-card-foreground">
                  {loading ? "—" : peerRevCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, ID, institution…"
            className="pl-9 w-80"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="research">Research</TabsTrigger>
          <TabsTrigger value="teaching">Teaching</TabsTrigger>
          <TabsTrigger value="peerreview">Peer Review</TabsTrigger>
          <TabsTrigger value="approvals">
            Approvals
            {stats.pending > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                {stats.pending}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {["all", "research", "teaching", "peerreview"].map(tab => (
          <TabsContent key={tab} value={tab} className="mt-4">
            <TableShell rows={filtered} />
          </TabsContent>
        ))}

        {/* Approvals Queue */}
        <TabsContent value="approvals" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Network Approval Queue</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : pendingList.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No pending applications.</p>
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Submission ID</TableHead>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Institution</TableHead>
                        <TableHead>Field of Study</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingList.map(m => (
                        <TableRow key={m._id}>
                          <TableCell className="font-mono text-sm font-medium">{m.submissionId}</TableCell>
                          <TableCell className="font-medium">{fullName(m)}</TableCell>
                          <TableCell className="text-muted-foreground">{m.institution || "—"}</TableCell>
                          <TableCell className="text-muted-foreground">{m.fieldOfStudy || "—"}</TableCell>
                          <TableCell className="text-muted-foreground">{m.country || "—"}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{fmt(m.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="sm" className="text-accent"
                                onClick={() => { setViewMember(m); setViewTab("personal"); }}>
                                <Eye className="h-3.5 w-3.5 mr-1" /> Review
                              </Button>
                              <Button variant="ghost" size="sm" className="text-success hover:text-success"
                                disabled={actionLoading} onClick={() => approveReq(m)}>
                                <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Approve
                              </Button>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
                                disabled={actionLoading} onClick={() => rejectReq(m)}>
                                <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── VIEW DIALOG ──────────────────────────────────────────── */}
      <Dialog open={!!viewMember} onOpenChange={() => setViewMember(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewMember ? fullName(viewMember) : ""}</DialogTitle>
            <DialogDescription>
              {viewMember?.submissionId} · <StatusBadge status={viewMember?.status ?? "pending"} />
            </DialogDescription>
          </DialogHeader>

          {viewMember && (
            <Tabs value={viewTab} onValueChange={setViewTab}>
              <TabsList className="w-full grid grid-cols-4">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="academic">Academic</TabsTrigger>
                <TabsTrigger value="interests">Interests</TabsTrigger>
                <TabsTrigger value="meta">Meta</TabsTrigger>
              </TabsList>

              {/* Personal */}
              <TabsContent value="personal" className="mt-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow label="First Name" value={viewMember.firstName} />
                  <InfoRow label="Last Name"  value={viewMember.lastName} />
                  <InfoRow label="Email"      value={viewMember.email} />
                  <InfoRow label="Phone"      value={viewMember.phone} />
                  <InfoRow label="Country"    value={viewMember.country} />
                </div>
              </TabsContent>

              {/* Academic */}
              <TabsContent value="academic" className="mt-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow label="Highest Degree"  value={viewMember.highestDegree} />
                  <InfoRow label="Institution"     value={viewMember.institution} />
                  <InfoRow label="Field of Study"  value={viewMember.fieldOfStudy} />
                  <InfoRow label="Graduation Year" value={viewMember.graduationYear} />
                  <InfoRow label="Has Publications" value={viewMember.hasPublications} />
                  <InfoRow label="Disciplines"     value={viewMember.disciplines} />
                </div>
                {viewMember.researchAreas && (
                  <div className="mt-3">
                    <p className="text-muted-foreground mb-1">Research Areas</p>
                    <p className="bg-muted/40 rounded-lg p-3">{viewMember.researchAreas}</p>
                  </div>
                )}
                {viewMember.motivation && (
                  <div className="mt-3">
                    <p className="text-muted-foreground mb-1">Motivation</p>
                    <p className="bg-muted/40 rounded-lg p-3">{viewMember.motivation}</p>
                  </div>
                )}
              </TabsContent>

              {/* Interests */}
              <TabsContent value="interests" className="mt-4 text-sm">
                <div className="space-y-4">
                  <div>
                    <p className="text-muted-foreground mb-2">Areas of Interest</p>
                    <InterestBadges member={viewMember} />
                  </div>
                  {viewMember.disciplines && (
                    <div>
                      <p className="text-muted-foreground mb-1">Disciplines</p>
                      <p className="bg-muted/40 rounded-lg p-3">{viewMember.disciplines}</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Meta */}
              <TabsContent value="meta" className="mt-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow label="Submission ID" value={viewMember.submissionId} />
                  <div>
                    <span className="text-muted-foreground">Status: </span>
                    <StatusBadge status={viewMember.status} />
                  </div>
                  <InfoRow
                    label="Submitted By"
                    value={
                      typeof viewMember.submittedBy === "object"
                        ? viewMember.submittedBy?.email || viewMember.submittedBy?._id
                        : viewMember.submittedBy
                    }
                  />
                  <InfoRow label="Created"      value={new Date(viewMember.createdAt).toLocaleString()} />
                  <InfoRow label="Last Updated" value={new Date(viewMember.updatedAt).toLocaleString()} />
                </div>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter className="flex-wrap gap-2 pt-2">
            {viewMember?.status === "pending" && (
              <>
                <Button variant="outline" className="text-success border-success/40" disabled={actionLoading}
                  onClick={() => { approveReq(viewMember); setViewMember(null); }}>
                  <ShieldCheck className="h-4 w-4 mr-1" /> Approve
                </Button>
                <Button variant="outline" className="text-destructive border-destructive/40" disabled={actionLoading}
                  onClick={() => { rejectReq(viewMember); setViewMember(null); }}>
                  <XCircle className="h-4 w-4 mr-1" /> Reject
                </Button>
              </>
            )}
            {viewMember?.status === "approved" && (
              <Button variant="outline" className="text-success border-success/40" disabled={actionLoading}
                onClick={() => { activateReq(viewMember); setViewMember(null); }}>
                <CheckCircle2 className="h-4 w-4 mr-1" /> Activate
              </Button>
            )}
            {(viewMember?.status === "active" || viewMember?.status === "approved") && (
              <Button variant="outline" disabled={actionLoading}
                onClick={() => { rejectReq(viewMember!); setViewMember(null); }}>
                <Ban className="h-4 w-4 mr-1" /> Suspend
              </Button>
            )}
            <Button variant="outline" onClick={() => setViewMember(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── CONFIRM DIALOG ───────────────────────────────────────── */}
      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmAction?.label}</AlertDialogTitle>
            <AlertDialogDescription>{confirmAction?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={actionLoading} onClick={() => confirmAction?.onConfirm()}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
