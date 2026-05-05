import { useState, useEffect } from "react";
import {
  Briefcase, CheckCircle2, Clock, Eye, Ban, ShieldCheck,
  Search, AlertTriangle, TrendingUp, XCircle, RefreshCw, Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";

// ─── CONFIG ───────────────────────────────────────────────────────────────────

const API = import.meta.env.VITE_NODE_API_URL;

// Same token key as AdminUsers.tsx
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("as_token")}`,
  "Content-Type": "application/json",
});

// ─── TYPES ────────────────────────────────────────────────────────────────────

type RequestStatus = "pending" | "active" | "completed" | "rejected";

interface AdvisoryRequest {
  _id: string;
  submissionId: string;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  advisoryType?: string;
  // Transcript
  university?: string;
  graduationYear?: string;
  transcriptPurpose?: string;
  // Degree
  degreeType?: string;
  fieldOfStudy?: string;
  preferredInstitutions?: string;
  // Mobility
  currentCountry?: string;
  destinationCountry?: string;
  mobilityPurpose?: string;
  // Institutional
  institutionName?: string;
  engagementType?: string;
  // Common
  additionalInfo?: string;
  urgency?: string;
  // Meta
  submittedBy?: { _id: string; name?: string; email?: string };
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── API CALLS ────────────────────────────────────────────────────────────────

// GET /api/advisory
async function fetchAllAdvisories(): Promise<AdvisoryRequest[]> {
  const res = await fetch(`${API}/api/advisory`, { headers: authHeader() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // handle { advisories: [] } or { data: [] } or plain []
  return Array.isArray(data) ? data : (data.advisories ?? data.data ?? []);
}

// PATCH /api/advisory/:id/status
async function patchStatus(id: string, status: RequestStatus): Promise<AdvisoryRequest> {
  const res = await fetch(`${API}/api/advisory/${id}/status`, {
    method: "PATCH",
    headers: authHeader(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.advisory ?? data;
}

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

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

const TYPE_LABELS: Record<string, string> = {
  transcript: "Transcript", degree: "Degree", mobility: "Mobility", institutional: "Institutional",
};

function TypeBadge({ type }: { type?: string }) {
  return (
    <Badge variant="secondary">{(type && TYPE_LABELS[type]) || type || "General"}</Badge>
  );
}

function UrgencyBadge({ urgency }: { urgency?: string }) {
  if (!urgency) return <span className="text-muted-foreground text-sm">—</span>;
  const v = urgency === "urgent" ? "destructive" : urgency === "high" ? "outline" : "secondary";
  return <Badge variant={v as any}>{urgency}</Badge>;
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

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

export default function AdminAdvisory() {
  const { toast } = useToast();

  const [advisories, setAdvisories]       = useState<AdvisoryRequest[]>([]);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab]       = useState("all");

  const [viewRequest, setViewRequest]     = useState<AdvisoryRequest | null>(null);
  const [viewTab, setViewTab]             = useState("personal");
  const [confirmAction, setConfirmAction] = useState<{
    label: string; description: string; onConfirm: () => void;
  } | null>(null);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadAdvisories = async () => {
    setLoading(true);
    try {
      setAdvisories(await fetchAllAdvisories());
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to load advisories.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAdvisories(); }, []);

  // ── Stats (computed from fetched data — no separate /stats route needed) ─
  const stats = {
    total:     advisories.length,
    active:    advisories.filter(a => a.status === "active").length,
    pending:   advisories.filter(a => a.status === "pending").length,
    completed: advisories.filter(a => a.status === "completed").length,
  };

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = advisories.filter(r => {
    const q = search.toLowerCase();
    const matchSearch =
      r.fullName.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.submissionId.toLowerCase().includes(q) ||
      (r.country ?? "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    const matchType   = activeTab === "all" || activeTab === "approvals" || r.advisoryType === activeTab;
    return matchSearch && matchStatus && matchType;
  });

  const pendingList = advisories.filter(r => r.status === "pending");

  // ── Status change ─────────────────────────────────────────────────────────
  const changeStatus = async (req: AdvisoryRequest, newStatus: RequestStatus) => {
    setActionLoading(true);
    try {
      const updated = await patchStatus(req._id, newStatus);
      setAdvisories(prev => prev.map(a => a._id === req._id ? { ...a, ...updated } : a));
      if (viewRequest?._id === req._id) setViewRequest(prev => prev ? { ...prev, ...updated } : null);
      toast({ title: "Updated", description: `${req.submissionId} → ${newStatus}` });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const confirm = (label: string, description: string, onConfirm: () => void) =>
    setConfirmAction({ label, description, onConfirm });

  const approveReq  = (r: AdvisoryRequest) =>
    confirm("Approve Request",  `Approve ${r.submissionId} and mark it active?`, () => changeStatus(r, "active"));
  const completeReq = (r: AdvisoryRequest) =>
    confirm("Mark Completed",   `Mark ${r.submissionId} as completed?`,          () => changeStatus(r, "completed"));
  const rejectReq   = (r: AdvisoryRequest) =>
    confirm("Reject Request",   `Reject ${r.submissionId}?`,                     () => changeStatus(r, "rejected"));
  const suspendReq  = (r: AdvisoryRequest) =>
    confirm("Suspend Request",  `Suspend ${r.submissionId}? Sets status to rejected.`, () => changeStatus(r, "rejected"));

  // ── Row renderer ──────────────────────────────────────────────────────────
  const renderRow = (req: AdvisoryRequest) => (
    <TableRow key={req._id}>
      <TableCell className="font-mono text-sm font-medium">{req.submissionId}</TableCell>
      <TableCell className="font-medium">{req.fullName}</TableCell>
      <TableCell className="text-muted-foreground text-sm">{req.email}</TableCell>
      <TableCell><TypeBadge type={req.advisoryType} /></TableCell>
      <TableCell><UrgencyBadge urgency={req.urgency} /></TableCell>
      <TableCell><StatusBadge status={req.status} /></TableCell>
      <TableCell className="text-muted-foreground text-sm">{fmt(req.createdAt)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-1 flex-wrap">
          <Button variant="ghost" size="sm" className="text-accent"
            onClick={() => { setViewRequest(req); setViewTab("personal"); }}>
            <Eye className="h-3.5 w-3.5 mr-1" /> View
          </Button>
          {req.status === "pending" && <>
            <Button variant="ghost" size="sm" className="text-success hover:text-success"
              disabled={actionLoading} onClick={() => approveReq(req)}>
              <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Approve
            </Button>
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
              disabled={actionLoading} onClick={() => rejectReq(req)}>
              <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
            </Button>
          </>}
          {req.status === "active" && <>
            <Button variant="ghost" size="sm" className="text-success hover:text-success"
              disabled={actionLoading} onClick={() => completeReq(req)}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Complete
            </Button>
            <Button variant="ghost" size="sm" className="text-warning hover:text-warning"
              disabled={actionLoading} onClick={() => suspendReq(req)}>
              <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
            </Button>
          </>}
        </div>
      </TableCell>
    </TableRow>
  );

  const TableShell = ({ rows }: { rows: AdvisoryRequest[] }) => (
    <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Submission ID</TableHead>
            <TableHead>Full Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Urgency</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={8} className="py-12 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
            </TableCell></TableRow>
          ) : rows.length === 0 ? (
            <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
              No records found.
            </TableCell></TableRow>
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
          <h1 className="text-2xl font-bold text-foreground">Advisory Management</h1>
          <p className="text-muted-foreground mt-1">Monitor and manage all advisory requests on Afrika Scholar.</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadAdvisories} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Requests"  value={stats.total}     icon={Briefcase}     loading={loading} desc="all time" />
        <MetricCard title="Active"          value={stats.active}    icon={Clock}         loading={loading} desc="in progress" />
        <MetricCard title="Pending Review"  value={stats.pending}   icon={AlertTriangle} loading={loading} desc="awaiting action" />
        <MetricCard title="Completed"       value={stats.completed} icon={CheckCircle2}  loading={loading} desc="resolved" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, email, ID…" className="pl-9 w-72"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-6 w-full max-w-3xl">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="transcript">Transcript</TabsTrigger>
          <TabsTrigger value="degree">Degree</TabsTrigger>
          <TabsTrigger value="mobility">Mobility</TabsTrigger>
          <TabsTrigger value="institutional">Institutional</TabsTrigger>
          <TabsTrigger value="approvals">
            Approvals
            {stats.pending > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                {stats.pending}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {["all", "transcript", "degree", "mobility", "institutional"].map(tab => (
          <TabsContent key={tab} value={tab} className="mt-4">
            <TableShell rows={filtered} />
          </TabsContent>
        ))}

        {/* Approvals queue */}
        <TabsContent value="approvals" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">Advisory Approval Queue</CardTitle></CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : pendingList.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No pending requests.</p>
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Submission ID</TableHead>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Urgency</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingList.map(req => (
                        <TableRow key={req._id}>
                          <TableCell className="font-mono text-sm font-medium">{req.submissionId}</TableCell>
                          <TableCell className="font-medium">{req.fullName}</TableCell>
                          <TableCell><TypeBadge type={req.advisoryType} /></TableCell>
                          <TableCell className="text-muted-foreground">{req.country || "—"}</TableCell>
                          <TableCell><UrgencyBadge urgency={req.urgency} /></TableCell>
                          <TableCell className="text-muted-foreground text-sm">{fmt(req.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="sm" className="text-accent"
                                onClick={() => { setViewRequest(req); setViewTab("personal"); }}>
                                <Eye className="h-3.5 w-3.5 mr-1" /> Review
                              </Button>
                              <Button variant="ghost" size="sm" className="text-success hover:text-success"
                                disabled={actionLoading} onClick={() => approveReq(req)}>
                                <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Approve
                              </Button>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
                                disabled={actionLoading} onClick={() => rejectReq(req)}>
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

      {/* View Dialog */}
      <Dialog open={!!viewRequest} onOpenChange={() => setViewRequest(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewRequest?.fullName}</DialogTitle>
            <DialogDescription>
              {viewRequest?.submissionId} · <TypeBadge type={viewRequest?.advisoryType} />
            </DialogDescription>
          </DialogHeader>

          {viewRequest && (
            <Tabs value={viewTab} onValueChange={setViewTab}>
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="advisory">Advisory Details</TabsTrigger>
                <TabsTrigger value="meta">Meta</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="mt-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow label="Full Name" value={viewRequest.fullName} />
                  <InfoRow label="Email"     value={viewRequest.email} />
                  <InfoRow label="Phone"     value={viewRequest.phone} />
                  <InfoRow label="Country"   value={viewRequest.country} />
                </div>
              </TabsContent>

              <TabsContent value="advisory" className="mt-4 text-sm space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow label="University"           value={viewRequest.university} />
                  <InfoRow label="Graduation Year"      value={viewRequest.graduationYear} />
                  <InfoRow label="Transcript Purpose"   value={viewRequest.transcriptPurpose} />
                  <InfoRow label="Degree Type"          value={viewRequest.degreeType} />
                  <InfoRow label="Field of Study"       value={viewRequest.fieldOfStudy} />
                  <InfoRow label="Preferred Institutions" value={viewRequest.preferredInstitutions} />
                  <InfoRow label="Current Country"      value={viewRequest.currentCountry} />
                  <InfoRow label="Destination Country"  value={viewRequest.destinationCountry} />
                  <InfoRow label="Mobility Purpose"     value={viewRequest.mobilityPurpose} />
                  <InfoRow label="Institution Name"     value={viewRequest.institutionName} />
                  <InfoRow label="Engagement Type"      value={viewRequest.engagementType} />
                  <InfoRow label="Urgency"              value={viewRequest.urgency} />
                </div>
                {viewRequest.additionalInfo && (
                  <div>
                    <p className="text-muted-foreground mb-1">Additional Information</p>
                    <p className="bg-muted/40 rounded-lg p-3">{viewRequest.additionalInfo}</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="meta" className="mt-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow label="Submission ID" value={viewRequest.submissionId} />
                  <div>
                    <span className="text-muted-foreground">Status: </span>
                    <StatusBadge status={viewRequest.status} />
                  </div>
                  <InfoRow
                    label="Submitted By"
                    value={typeof viewRequest.submittedBy === "object"
                      ? viewRequest.submittedBy?.email || viewRequest.submittedBy?._id
                      : viewRequest.submittedBy}
                  />
                  <InfoRow label="Created"      value={new Date(viewRequest.createdAt).toLocaleString()} />
                  <InfoRow label="Last Updated" value={new Date(viewRequest.updatedAt).toLocaleString()} />
                </div>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter className="flex-wrap gap-2 pt-2">
            {viewRequest?.status === "pending" && <>
              <Button variant="outline" className="text-success border-success/40" disabled={actionLoading}
                onClick={() => { approveReq(viewRequest); setViewRequest(null); }}>
                <ShieldCheck className="h-4 w-4 mr-1" /> Approve
              </Button>
              <Button variant="outline" className="text-destructive border-destructive/40" disabled={actionLoading}
                onClick={() => { rejectReq(viewRequest); setViewRequest(null); }}>
                <XCircle className="h-4 w-4 mr-1" /> Reject
              </Button>
            </>}
            {viewRequest?.status === "active" && <>
              <Button variant="outline" className="text-success border-success/40" disabled={actionLoading}
                onClick={() => { completeReq(viewRequest); setViewRequest(null); }}>
                <CheckCircle2 className="h-4 w-4 mr-1" /> Mark Complete
              </Button>
              <Button variant="outline" disabled={actionLoading}
                onClick={() => { suspendReq(viewRequest); setViewRequest(null); }}>
                <Ban className="h-4 w-4 mr-1" /> Suspend
              </Button>
            </>}
            <Button variant="outline" onClick={() => setViewRequest(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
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
