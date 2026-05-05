import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { MetricCard } from "@/components/MetricCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Building2, Users, FileText, Activity, Eye, Loader2, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

// ─── Types ────────────────────────────────────────────────────────────────────

type InstitutionStatus = "pending" | "reviewing" | "approved" | "rejected";

interface Institution {
  _id: string;
  submissionId: string;

  // Organisation
  orgName: string;
  orgType?: string;
  country?: string;
  website?: string;

  // Contact
  contactPerson?: string;
  title?: string;
  email?: string;
  phone?: string;

  // Support & expertise
  supportTypes?: string[];
  discipline?: string;
  expertiseLevel?: string;
  academicsNeeded?: string;

  // Engagement
  engagementType?: string;
  engagementMode?: string;
  startDate?: string;
  duration?: string;

  // Governance
  accreditationLinked?: string;
  regulatoryBody?: string;
  namedLeads?: string;
  backgroundDocs?: string;

  // Scope
  description?: string;
  budget?: string;

  // Next steps
  nextStep?: string;
  hearAbout?: string;

  // Meta
  submittedBy?: string;
  status: InstitutionStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const API = import.meta.env.VITE_NODE_API_URL;

const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("as_token")}`,
  "Content-Type": "application/json",
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

// Map schema status → StatusBadge-compatible status
function badgeStatus(status: InstitutionStatus) {
  const map: Record<InstitutionStatus, string> = {
    pending:   "pending",
    reviewing: "review",
    approved:  "active",
    rejected:  "flagged",
  };
  return map[status] as any;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminInstitutions() {
  const { toast } = useToast();

  const [institutions, setInstitutions]   = useState<Institution[]>([]);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [search, setSearch]           = useState("");
  const [typeFilter, setTypeFilter]   = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewInst, setViewInst]       = useState<Institution | null>(null);
  const [viewTab, setViewTab]         = useState("info");
  const [suspendInst, setSuspendInst] = useState<Institution | null>(null);
  const [overrideInst, setOverrideInst] = useState<Institution | null>(null);
  const [overrideStatus, setOverrideStatus] = useState<InstitutionStatus | "">("");

  // ─── Fetch: GET /api/institutions ──────────────────────────────────────────
  const fetchInstitutions = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/institutions`, { headers: authHeader() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setInstitutions(data.institutions);
      } else {
        toast({ title: "Error", description: data.message || "Failed to load institutions.", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Connection Error", description: "Could not reach the server.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInstitutions(); }, []);

  // ─── Action: PATCH /api/institutions/:id/status ────────────────────────────
  const patchStatus = async (id: string, status: InstitutionStatus): Promise<boolean> => {
    setActionLoading(id);
    try {
      const res  = await fetch(`${API}/api/institutions/${id}/status`, {
        method:  "PATCH",
        headers: authHeader(),
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Update failed");
      setInstitutions(prev =>
        prev.map(i => i._id === id ? { ...i, status } : i)
      );
      return true;
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update status.", variant: "destructive" });
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  // ─── Handler: Suspend / Reactivate ─────────────────────────────────────────
  const handleSuspendToggle = async () => {
    if (!suspendInst) return;
    const newStatus: InstitutionStatus =
      suspendInst.status === "rejected" ? "approved" : "rejected";
    const success = await patchStatus(suspendInst._id, newStatus);
    if (success) {
      toast({
        title: newStatus === "rejected" ? "Institution Suspended" : "Institution Reactivated",
        description: `${suspendInst.orgName} has been ${newStatus === "rejected" ? "suspended" : "reactivated"}.`,
      });
      setSuspendInst(null);
    }
  };

  // ─── Handler: Override Status ──────────────────────────────────────────────
  const handleOverride = async () => {
    if (!overrideInst || !overrideStatus) return;
    const success = await patchStatus(overrideInst._id, overrideStatus as InstitutionStatus);
    if (success) {
      toast({ title: "Status Updated", description: `${overrideInst.orgName} set to "${overrideStatus}".` });
      setOverrideInst(null);
      setOverrideStatus("");
    }
  };

  // ─── Filtering ─────────────────────────────────────────────────────────────
  const filtered = institutions.filter(i => {
    const q = search.toLowerCase();
    const matchSearch =
      (i.orgName  || "").toLowerCase().includes(q) ||
      (i.country  || "").toLowerCase().includes(q) ||
      (i.submissionId || "").toLowerCase().includes(q);
    const matchType   = typeFilter   === "all" || i.orgType  === typeFilter;
    const matchStatus = statusFilter === "all" || i.status   === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  // ─── Metrics ───────────────────────────────────────────────────────────────
  const totalCount    = institutions.length;
  const activeCount   = institutions.filter(i => i.status === "approved").length;

  // ─── Unique org types for filter ──────────────────────────────────────────
  const orgTypes = Array.from(new Set(institutions.map(i => i.orgType).filter(Boolean))) as string[];

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Institutions</h1>
        <p className="text-muted-foreground mt-1">
          Manage universities, organizations, and institutional partnerships on Afrika Scholar.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Institutions"
          value={String(totalCount)}
          icon={Building2}
          trend={`${totalCount} institutions`}
        />
        <MetricCard
          title="Active Institutional Accounts"
          value={String(activeCount)}
          icon={Activity}
          trend={`${activeCount} active institutions`}
        />
        <MetricCard
          title="Institutional Faculty Users"
          value="—"
          icon={Users}
          trend="faculty members"
        />
        <MetricCard
          title="Institutional Research Outputs"
          value="—"
          icon={FileText}
          trend="papers"
        />
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search institutions..."
            className="pl-9 w-64"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {orgTypes.map(t => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="reviewing">Reviewing</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={fetchInstitutions}>
          <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40 gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading institutions...</span>
        </div>
      ) : (
        <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Institution Name</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(inst => (
                <TableRow key={inst._id}>
                  <TableCell className="font-medium">{inst.orgName}</TableCell>
                  <TableCell className="text-muted-foreground">{inst.country || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{inst.orgType || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{inst.contactPerson || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(inst.createdAt)}</TableCell>
                  <TableCell><StatusBadge status={badgeStatus(inst.status)} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 flex-wrap">
                      <Button
                        variant="ghost-accent" size="sm"
                        onClick={() => { setViewInst(inst); setViewTab("info"); }}
                      >
                        <Eye className="h-3.5 w-3.5 mr-1" /> View
                      </Button>
                      <Button
                        variant="ghost-accent" size="sm"
                        onClick={() => { setViewInst(inst); setViewTab("engagement"); }}
                      >
                        <FileText className="h-3.5 w-3.5 mr-1" /> Details
                      </Button>
                      <Button
                        variant="ghost-accent" size="sm"
                        disabled={actionLoading === inst._id}
                        onClick={() => { setOverrideInst(inst); setOverrideStatus(inst.status); }}
                      >
                        Override
                      </Button>
                      <Button
                        variant="ghost" size="sm"
                        disabled={actionLoading === inst._id}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setSuspendInst(inst)}
                      >
                        {actionLoading === inst._id
                          ? <Loader2 className="h-3 w-3 animate-spin" />
                          : inst.status === "rejected" ? "Reactivate" : "Suspend"
                        }
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No institutions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ── View Institution Dialog ── */}
      <Dialog open={!!viewInst} onOpenChange={() => setViewInst(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">{viewInst?.orgName}</DialogTitle>
            <DialogDescription>
              {viewInst?.submissionId} · {viewInst?.country} {viewInst?.orgType ? `— ${viewInst.orgType}` : ""}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={viewTab} onValueChange={setViewTab}>
            <TabsList className="w-full grid grid-cols-4">
              <TabsTrigger value="info">Information</TabsTrigger>
              <TabsTrigger value="engagement">Engagement</TabsTrigger>
              <TabsTrigger value="governance">Governance</TabsTrigger>
              <TabsTrigger value="scope">Scope</TabsTrigger>
            </TabsList>

            {/* ── Information ── */}
            <TabsContent value="info" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Organisation",    viewInst?.orgName],
                  ["Type",           viewInst?.orgType],
                  ["Country",        viewInst?.country],
                  ["Website",        viewInst?.website],
                  ["Contact Person", viewInst?.contactPerson],
                  ["Title",          viewInst?.title],
                  ["Email",          viewInst?.email],
                  ["Phone",          viewInst?.phone],
                  ["Status",         null], // rendered separately
                  ["Submitted",      viewInst ? formatDate(viewInst.createdAt) : "—"],
                ].map(([label, val]) =>
                  label === "Status" ? (
                    <div key="status">
                      <span className="text-muted-foreground">Status: </span>
                      {viewInst && <StatusBadge status={badgeStatus(viewInst.status)} />}
                    </div>
                  ) : (
                    <div key={label as string}>
                      <span className="text-muted-foreground">{label}: </span>
                      <span className="font-medium">{(val as string) || "—"}</span>
                    </div>
                  )
                )}
              </div>

              {viewInst?.supportTypes && viewInst.supportTypes.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Support Types
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {viewInst.supportTypes.map(s => (
                      <span key={s} className="text-xs bg-accent/15 text-accent px-2 py-0.5 rounded-full font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── Engagement ── */}
            <TabsContent value="engagement" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Discipline",        viewInst?.discipline],
                  ["Expertise Level",   viewInst?.expertiseLevel],
                  ["Academics Needed",  viewInst?.academicsNeeded],
                  ["Engagement Type",   viewInst?.engagementType],
                  ["Engagement Mode",   viewInst?.engagementMode],
                  ["Start Date",        viewInst?.startDate],
                  ["Duration",          viewInst?.duration],
                  ["Budget",            viewInst?.budget],
                ].map(([label, val]) => (
                  <div key={label as string}>
                    <span className="text-muted-foreground">{label}: </span>
                    <span className="font-medium">{(val as string) || "—"}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* ── Governance ── */}
            <TabsContent value="governance" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Accreditation Linked", viewInst?.accreditationLinked],
                  ["Regulatory Body",      viewInst?.regulatoryBody],
                  ["Named Leads",          viewInst?.namedLeads],
                  ["Background Docs",      viewInst?.backgroundDocs],
                  ["Hear About",           viewInst?.hearAbout],
                  ["Next Step",            viewInst?.nextStep],
                ].map(([label, val]) => (
                  <div key={label as string} className="col-span-2 sm:col-span-1">
                    <span className="text-muted-foreground">{label}: </span>
                    <span className="font-medium">{(val as string) || "—"}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* ── Scope ── */}
            <TabsContent value="scope" className="space-y-4 mt-4">
              {viewInst?.description ? (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Description
                  </p>
                  <p className="text-sm text-card-foreground leading-relaxed rounded-lg bg-muted/50 p-4">
                    {viewInst.description}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No description provided.</p>
              )}

              <div className="border-t pt-4 flex gap-2">
                <Button
                  variant="accent" size="sm"
                  disabled={actionLoading === viewInst?._id}
                  onClick={async () => {
                    if (!viewInst) return;
                    const success = await patchStatus(viewInst._id, "approved");
                    if (success) {
                      toast({ title: "Approved", description: `${viewInst.orgName} has been approved.` });
                      setViewInst(null);
                    }
                  }}
                >
                  {actionLoading === viewInst?._id
                    ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                    : null
                  }
                  Approve Institution
                </Button>
                <Button
                  variant="outline" size="sm"
                  disabled={actionLoading === viewInst?._id}
                  onClick={async () => {
                    if (!viewInst) return;
                    const success = await patchStatus(viewInst._id, "reviewing");
                    if (success) {
                      toast({ title: "Marked for Review", description: `${viewInst.orgName} is under review.` });
                      setViewInst(null);
                    }
                  }}
                >
                  Mark Under Review
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* ── Override Status Dialog ── */}
      <Dialog open={!!overrideInst} onOpenChange={() => { setOverrideInst(null); setOverrideStatus(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Override Status</DialogTitle>
            <DialogDescription>Update status for "{overrideInst?.orgName}"</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <Select value={overrideStatus} onValueChange={v => setOverrideStatus(v as InstitutionStatus)}>
              <SelectTrigger><SelectValue placeholder="Select a status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reviewing">Reviewing</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setOverrideInst(null); setOverrideStatus(""); }}>
              Cancel
            </Button>
            <Button
              variant="accent"
              disabled={!overrideStatus || actionLoading === overrideInst?._id}
              onClick={handleOverride}
            >
              {actionLoading === overrideInst?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Suspend / Reactivate Confirmation ── */}
      <AlertDialog open={!!suspendInst} onOpenChange={() => setSuspendInst(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {suspendInst?.status === "rejected" ? "Reactivate" : "Suspend"} {suspendInst?.orgName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {suspendInst?.status === "rejected"
                ? `This will restore access for ${suspendInst?.orgName}.`
                : `This will restrict access for ${suspendInst?.orgName}. This action can be reversed.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionLoading === suspendInst?._id}
              onClick={handleSuspendToggle}
            >
              {actionLoading === suspendInst?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              {suspendInst?.status === "rejected" ? "Reactivate" : "Suspend"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
