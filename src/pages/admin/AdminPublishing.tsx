import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { MetricCard } from "@/components/MetricCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, FileText, Clock, CheckCircle, XCircle, Eye, Send, Flag, AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// ─── Types ────────────────────────────────────────────────────────────────────

type ManuscriptStatus = "pending" | "under_review" | "accepted" | "rejected" | "completed";

interface CoAuthor {
  name?: string;
  email?: string;
  institution?: string;
  role?: string;
}

interface CorrespondingAuthor {
  name?: string;
  email?: string;
  institution?: string;
  country?: string;
  orcid?: string;
}

interface Manuscript {
  _id: string;
  submissionId: string;
  title: string;
  abstract?: string;
  keywords?: string;
  articleType?: string;
  discipline?: string;
  journalId?: string;
  journalTitle?: string;
  correspondingAuthor?: CorrespondingAuthor;
  coAuthors?: CoAuthor[];
  declarations?: Record<string, any>;
  license?: string;
  status: ManuscriptStatus;
  submittedBy?: string;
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

// Map API status → StatusBadge-compatible status
function badgeStatus(status: ManuscriptStatus) {
  const map: Record<ManuscriptStatus, string> = {
    pending:      "pending",
    under_review: "review",
    accepted:     "active",
    rejected:     "flagged",
    completed:    "completed",
  };
  return map[status] as any;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminPublishing() {
  const { toast } = useToast();

  const [manuscripts, setManuscripts]       = useState<Manuscript[]>([]);
  const [loading, setLoading]               = useState(true);
  const [actionLoading, setActionLoading]   = useState<string | null>(null);

  const [search, setSearch]                 = useState("");
  const [statusFilter, setStatusFilter]     = useState("all");

  // Dialogs
  const [viewMs, setViewMs]                 = useState<Manuscript | null>(null);
  const [viewTab, setViewTab]               = useState("details");
  const [overrideMs, setOverrideMs]         = useState<Manuscript | null>(null);
  const [overrideDecision, setOverrideDecision] = useState<ManuscriptStatus | "">("");
  const [feedbackMs, setFeedbackMs]         = useState<Manuscript | null>(null);
  const [feedbackText, setFeedbackText]     = useState("");
  const [flagMs, setFlagMs]                 = useState<Manuscript | null>(null);

  // ─── Fetch: GET /api/manuscripts ─────────────────────────────────────────
  const fetchManuscripts = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/manuscripts`, { headers: authHeader() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setManuscripts(data.manuscripts);
      } else {
        toast({ title: "Error", description: data.message || "Failed to load manuscripts.", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Connection Error", description: "Could not reach the server.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchManuscripts(); }, []);

  // ─── Action: PATCH /api/manuscripts/:id/status ───────────────────────────
  const patchStatus = async (id: string, status: ManuscriptStatus): Promise<boolean> => {
    setActionLoading(id);
    try {
      const res  = await fetch(`${API}/api/manuscripts/${id}/status`, {
        method:  "PATCH",
        headers: authHeader(),
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Update failed");
      // Update local state
      setManuscripts(prev =>
        prev.map(m => m._id === id ? { ...m, status } : m)
      );
      return true;
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update status.", variant: "destructive" });
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  // ─── Handler: Override Decision ──────────────────────────────────────────
  const handleOverride = async () => {
    if (!overrideMs || !overrideDecision) return;
    const success = await patchStatus(overrideMs._id, overrideDecision as ManuscriptStatus);
    if (success) {
      toast({ title: "Decision Updated", description: `"${overrideMs.title}" set to "${overrideDecision}".` });
      setOverrideMs(null);
      setOverrideDecision("");
    }
  };

  // ─── Handler: Flag ───────────────────────────────────────────────────────
  const handleFlag = async () => {
    if (!flagMs) return;
    const success = await patchStatus(flagMs._id, "rejected");
    if (success) {
      toast({ title: "Manuscript Flagged", description: `"${flagMs.title}" has been flagged.` });
      setFlagMs(null);
      setViewMs(null);
    }
  };

  // ─── Handler: Send Feedback (UI only — no email endpoint yet) ────────────
  const handleFeedback = () => {
    if (!feedbackMs || !feedbackText.trim()) return;
    toast({ title: "Feedback Sent", description: `Editorial feedback sent for "${feedbackMs.title}".` });
    setFeedbackMs(null);
    setFeedbackText("");
  };

  // ─── Handler: Request Revision ───────────────────────────────────────────
  const handleRequestRevision = async (ms: Manuscript) => {
    const success = await patchStatus(ms._id, "under_review");
    if (success) {
      toast({ title: "Revision Requested", description: `Revision request sent for "${ms.title}".` });
      setViewMs(null);
    }
  };

  // ─── Filtering ────────────────────────────────────────────────────────────
  const filtered = manuscripts.filter(m => {
    const q = search.toLowerCase();
    const matchSearch =
      m.title.toLowerCase().includes(q) ||
      (m.correspondingAuthor?.name || "").toLowerCase().includes(q) ||
      (m.submissionId || "").toLowerCase().includes(q);
    const matchStatus =
      statusFilter === "all" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // ─── Metrics ─────────────────────────────────────────────────────────────
  const totalCount     = manuscripts.length;
  const reviewCount    = manuscripts.filter(m => m.status === "under_review").length;
  const acceptedCount  = manuscripts.filter(m => m.status === "accepted" || m.status === "completed").length;
  const rejectedCount  = manuscripts.filter(m => m.status === "rejected").length;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Publishing Activity</h1>
        <p className="text-muted-foreground mt-1">
          Monitor manuscript submissions, peer review workflows, and publication decisions.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Submitted"    value={totalCount.toString()}    icon={FileText}    trend="all time" />
        <MetricCard title="Under Review"       value={reviewCount.toString()}   icon={Clock}       trend="in progress" />
        <MetricCard title="Accepted"           value={acceptedCount.toString()} icon={CheckCircle} trend="papers" />
        <MetricCard title="Rejected"           value={rejectedCount.toString()} icon={XCircle}     trend="manuscripts" />
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search manuscripts..."
            className="pl-9 w-64"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="under_review">Under Review</SelectItem>
            <SelectItem value="accepted">Accepted</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={fetchManuscripts}>
          <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40 gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading manuscripts...</span>
        </div>
      ) : (
        <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submission ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Corresponding Author</TableHead>
                <TableHead>Journal</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(m => (
                <TableRow key={m._id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">{m.submissionId}</TableCell>
                  <TableCell className="font-medium max-w-[220px] truncate">{m.title}</TableCell>
                  <TableCell>{m.correspondingAuthor?.name || "—"}</TableCell>
                  <TableCell className="text-muted-foreground max-w-[160px] truncate">
                    {m.journalTitle || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(m.createdAt)}</TableCell>
                  <TableCell><StatusBadge status={badgeStatus(m.status)} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost-accent" size="sm"
                        onClick={() => { setViewMs(m); setViewTab("details"); }}
                      >
                        <Eye className="h-3.5 w-3.5 mr-1" /> View
                      </Button>
                      <Button
                        variant="ghost-accent" size="sm"
                        disabled={actionLoading === m._id}
                        onClick={() => { setOverrideMs(m); setOverrideDecision(m.status); }}
                      >
                        {actionLoading === m._id
                          ? <Loader2 className="h-3 w-3 animate-spin" />
                          : "Override"
                        }
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No manuscripts found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ── View Manuscript Dialog ── */}
      <Dialog open={!!viewMs} onOpenChange={() => setViewMs(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg leading-snug">{viewMs?.title}</DialogTitle>
            <DialogDescription>
              {viewMs?.submissionId} · {viewMs && formatDate(viewMs.createdAt)}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={viewTab} onValueChange={setViewTab}>
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="authors">Authors</TabsTrigger>
              <TabsTrigger value="actions">Actions</TabsTrigger>
            </TabsList>

            {/* ── Details ── */}
            <TabsContent value="details" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Status: </span>
                  {viewMs && <StatusBadge status={badgeStatus(viewMs.status)} />}
                </div>
                <div>
                  <span className="text-muted-foreground">Article Type: </span>
                  <span className="font-medium capitalize">{viewMs?.articleType || "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Discipline: </span>
                  <span className="font-medium">{viewMs?.discipline || "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">License: </span>
                  <span className="font-medium uppercase">{viewMs?.license || "—"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Journal: </span>
                  <span className="font-medium">{viewMs?.journalTitle || "—"}</span>
                </div>
                {viewMs?.keywords && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Keywords: </span>
                    <span className="font-medium">{viewMs.keywords}</span>
                  </div>
                )}
              </div>

              {viewMs?.abstract && (
                <div className="border-t pt-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Abstract</p>
                  <p className="text-sm text-card-foreground leading-relaxed">{viewMs.abstract}</p>
                </div>
              )}

              {viewMs?.declarations && Object.keys(viewMs.declarations).length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Declarations
                  </p>
                  <div className="space-y-1 text-sm">
                    {Object.entries(viewMs.declarations).map(([key, val]) => (
                      <div key={key}>
                        <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, " $1")}: </span>
                        <span className="font-medium">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── Authors ── */}
            <TabsContent value="authors" className="space-y-4 mt-4">
              {/* Corresponding author */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Corresponding Author
                </p>
                <div className="rounded-lg bg-muted/50 p-4 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name: </span>
                    <span className="font-medium">{viewMs?.correspondingAuthor?.name || "—"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email: </span>
                    <span className="font-medium">{viewMs?.correspondingAuthor?.email || "—"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Institution: </span>
                    <span className="font-medium">{viewMs?.correspondingAuthor?.institution || "—"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Country: </span>
                    <span className="font-medium">{viewMs?.correspondingAuthor?.country || "—"}</span>
                  </div>
                  {viewMs?.correspondingAuthor?.orcid && (
                    <div className="col-span-2">
                      <span className="text-muted-foreground">ORCID: </span>
                      <span className="font-medium font-mono">{viewMs.correspondingAuthor.orcid}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Co-authors */}
              {viewMs?.coAuthors && viewMs.coAuthors.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Co-Authors ({viewMs.coAuthors.length})
                  </p>
                  <div className="space-y-2">
                    {viewMs.coAuthors.map((ca, i) => (
                      <div key={i} className="rounded-lg bg-muted/50 p-3 text-sm">
                        <p className="font-medium">{ca.name || "Unnamed"}</p>
                        {ca.email && <p className="text-muted-foreground">{ca.email}</p>}
                        {ca.institution && <p className="text-muted-foreground">{ca.institution}</p>}
                        {ca.role && (
                          <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full mt-1 inline-block capitalize">
                            {ca.role}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(!viewMs?.coAuthors || viewMs.coAuthors.length === 0) && (
                <p className="text-sm text-muted-foreground">No co-authors listed.</p>
              )}
            </TabsContent>

            {/* ── Actions ── */}
            <TabsContent value="actions" className="space-y-3 mt-4">
              <p className="text-sm text-muted-foreground">
                Take editorial actions on this manuscript.
              </p>
              <div className="space-y-2">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  disabled={actionLoading === viewMs?._id}
                  onClick={() => { setOverrideMs(viewMs); setViewMs(null); }}
                >
                  Override Decision
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  disabled={actionLoading === viewMs?._id}
                  onClick={() => viewMs && handleRequestRevision(viewMs)}
                >
                  {actionLoading === viewMs?._id
                    ? <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    : <AlertTriangle className="h-4 w-4 mr-2" />
                  }
                  Request Revision
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => { setFeedbackMs(viewMs); setViewMs(null); }}
                >
                  <Send className="h-4 w-4 mr-2" /> Send Feedback to Author
                </Button>
                <Button
                  className="w-full justify-start text-destructive hover:text-destructive"
                  variant="outline"
                  onClick={() => { setFlagMs(viewMs); }}
                >
                  <Flag className="h-4 w-4 mr-2" /> Flag & Reject Manuscript
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* ── Override Decision Dialog ── */}
      <Dialog
        open={!!overrideMs}
        onOpenChange={() => { setOverrideMs(null); setOverrideDecision(""); }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Override Editorial Decision</DialogTitle>
            <DialogDescription>
              Update status for "{overrideMs?.title}"
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <Label>New Status</Label>
            <Select
              value={overrideDecision}
              onValueChange={v => setOverrideDecision(v as ManuscriptStatus)}
            >
              <SelectTrigger><SelectValue placeholder="Select a status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="accepted">Accept</SelectItem>
                <SelectItem value="rejected">Reject</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setOverrideMs(null); setOverrideDecision(""); }}>
              Cancel
            </Button>
            <Button
              variant="accent"
              disabled={!overrideDecision || actionLoading === overrideMs?._id}
              onClick={handleOverride}
            >
              {actionLoading === overrideMs?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              Apply Decision
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Send Feedback Dialog ── */}
      <Dialog
        open={!!feedbackMs}
        onOpenChange={() => { setFeedbackMs(null); setFeedbackText(""); }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Editorial Feedback</DialogTitle>
            <DialogDescription>Feedback for "{feedbackMs?.title}"</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <Label>Message to Author</Label>
            <Textarea
              placeholder="Enter editorial feedback..."
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setFeedbackMs(null); setFeedbackText(""); }}>
              Cancel
            </Button>
            <Button variant="accent" onClick={handleFeedback} disabled={!feedbackText.trim()}>
              <Send className="h-3.5 w-3.5 mr-1" /> Send Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Flag & Reject Confirmation ── */}
      <AlertDialog open={!!flagMs} onOpenChange={() => setFlagMs(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Flag & Reject "{flagMs?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the manuscript as rejected. The author will need to resubmit.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionLoading === flagMs?._id}
              onClick={handleFlag}
            >
              {actionLoading === flagMs?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              Flag & Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
