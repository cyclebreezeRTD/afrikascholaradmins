import { useState, useEffect } from "react";
import { MetricCard } from "@/components/MetricCard";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, BookOpen, Clock, Users as UsersIcon, FileText, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

// ─── Types ────────────────────────────────────────────────────────────────────

type JournalStatus =
  | "active" | "pending" | "suspended"
  | "approved" | "rejected" | "under_review";

interface BoardMember {
  name: string;
  title?: string;
  affiliation?: string;
}

interface Journal {
  _id: string;
  name: string;
  field: string;
  subDiscipline?: string;
  editor: string;
  editorTitle?: string;
  editorAffiliation?: string;
  contactEmail?: string;
  articles: number;
  status: JournalStatus;
  issn: string;
  publisher: string;
  boardMembers: BoardMember[];
  submissions: number;
  acceptanceRate: string;
  avgReviewDays: number;
  description: string;
  website?: string;
  country?: string;
  frequency?: string;
  languages?: string;
  policies?: {
    reviewType?: string;
    license?: string;
    embargo?: string;
    refStyle?: string;
    plagiarismTool?: boolean;
    aiDisclosure?: boolean;
    dataSharing?: boolean;
    retractReasons?: string[];
    authorGuidelines?: string;
    ethicsStatement?: string;
  };
  commitPeerReview?: boolean;
  commitEthics?: boolean;
  commitNoPredatory?: boolean;
}

interface JournalProposal {
  _id: string;
  title: string;
  proposedEditor: string;
  field: string;
  submissionDate: string;
  status: "pending";
  description: string;
  contactEmail?: string;
  country?: string;
  institution?: string;
  website?: string;
  frequency?: string;
  boardMembers?: BoardMember[];
  commitPeerReview?: boolean;
  commitEthics?: boolean;
  commitNoPredatory?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const API = import.meta.env.VITE_NODE_API_URL;

function authHeaders() {
  const token = localStorage.getItem("as_token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

function mapJournalFromApi(j: any): Journal {
  return {
    _id: j._id,
    name: j.title,
    field: j.discipline,
    subDiscipline: j.subDiscipline || undefined,
    editor: j.editorName,
    editorTitle: j.editorTitle || undefined,
    editorAffiliation: j.editorAffiliation || undefined,
    contactEmail: j.contactEmail || undefined,
    articles: 0,
    status: j.status,
    issn: j.submissionId || "N/A",
    publisher: j.institution || "Afrika Scholar",
    boardMembers: j.boardMembers || [],
    submissions: 0,
    acceptanceRate: "N/A",
    avgReviewDays: 0,
    description: j.scope || "No description provided.",
    website: j.website || undefined,
    country: j.country || undefined,
    frequency: j.frequency || undefined,
    languages: j.languages || undefined,
    policies: j.policies || undefined,
    commitPeerReview: j.commitPeerReview,
    commitEthics: j.commitEthics,
    commitNoPredatory: j.commitNoPredatory,
  };
}

function mapProposalFromApi(j: any): JournalProposal {
  return {
    _id: j._id,
    title: j.title,
    proposedEditor: j.editorName,
    field: j.discipline,
    submissionDate: new Date(j.createdAt).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    }),
    status: "pending" as const,
    description: j.scope || "No description provided.",
    contactEmail: j.contactEmail || undefined,
    country: j.country || undefined,
    institution: j.institution || undefined,
    website: j.website || undefined,
    frequency: j.frequency || undefined,
    boardMembers: j.boardMembers || [],
    commitPeerReview: j.commitPeerReview,
    commitEthics: j.commitEthics,
    commitNoPredatory: j.commitNoPredatory,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminJournals() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [proposals, setProposals] = useState<JournalProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [proposalSearch, setProposalSearch] = useState("");

  const [viewJournal, setViewJournal] = useState<Journal | null>(null);
  const [viewBoard, setViewBoard] = useState<Journal | null>(null);
  const [suspendJournal, setSuspendJournal] = useState<Journal | null>(null);
  const [moderateJournal, setModerateJournal] = useState<Journal | null>(null);
  const [reviewProposal, setReviewProposal] = useState<JournalProposal | null>(null);
  const [rejectProposal, setRejectProposal] = useState<JournalProposal | null>(null);

  const { toast } = useToast();

  // ─── Fetch: GET /api/journals ─────────────────────────────────────────────
  const fetchJournals = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/journals`, {
        headers: authHeaders(),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      if (data.success) {
        const nonPending = data.journals
          .filter((j: any) => j.status !== "pending")
          .map(mapJournalFromApi);

        const pending = data.journals
          .filter((j: any) => j.status === "pending")
          .map(mapProposalFromApi);

        setJournals(nonPending);
        setProposals(pending);
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to load journals.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Connection Error",
        description: "Could not reach the server. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJournals(); }, []);

  // ─── Action: PATCH /api/journals/:id/status ───────────────────────────────
  const patchStatus = async (id: string, status: string): Promise<boolean> => {
    setActionLoading(id);
    try {
      const res = await fetch(`${API}/api/journals/${id}/status`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Update failed");
      return true;
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update journal status.",
        variant: "destructive",
      });
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  // ─── Handler: Suspend / Reactivate ───────────────────────────────────────
  const handleSuspendToggle = async (journal: Journal) => {
    const newStatus = journal.status === "suspended" ? "approved" : "suspended";
    const success = await patchStatus(journal._id, newStatus);
    if (success) {
      setJournals(prev =>
        prev.map(j => j._id === journal._id ? { ...j, status: newStatus as JournalStatus } : j)
      );
      setSuspendJournal(null);
      toast({
        title: newStatus === "suspended" ? "Journal Suspended" : "Journal Reactivated",
        description: `"${journal.name}" has been ${newStatus === "suspended" ? "suspended" : "reactivated"}.`,
      });
    }
  };

  // ─── Handler: Mark Under Review ───────────────────────────────────────────
  const handleMarkUnderReview = async (proposal: JournalProposal) => {
    const success = await patchStatus(proposal._id, "under_review");
    if (success) {
      // Move from proposals list to journals list as under_review
      setProposals(prev => prev.filter(p => p._id !== proposal._id));
      setJournals(prev => [...prev, {
        _id: proposal._id,
        name: proposal.title,
        field: proposal.field,
        editor: proposal.proposedEditor,
        contactEmail: proposal.contactEmail,
        articles: 0,
        status: "under_review" as JournalStatus,
        issn: "Pending",
        publisher: proposal.institution || "Afrika Scholar",
        boardMembers: proposal.boardMembers || [],
        submissions: 0,
        acceptanceRate: "N/A",
        avgReviewDays: 0,
        description: proposal.description,
        country: proposal.country,
        website: proposal.website,
        frequency: proposal.frequency,
      }]);
      setReviewProposal(null);
      toast({ title: "Marked Under Review", description: `"${proposal.title}" is now under review.` });
    }
  };

  // ─── Handler: Approve Proposal ────────────────────────────────────────────
  const handleApproveProposal = async (proposal: JournalProposal) => {
    const success = await patchStatus(proposal._id, "approved");
    if (success) {
      setProposals(prev => prev.filter(p => p._id !== proposal._id));
      setJournals(prev => {
        // If already in journals (was under_review), update status
        const exists = prev.find(j => j._id === proposal._id);
        if (exists) {
          return prev.map(j =>
            j._id === proposal._id ? { ...j, status: "approved" as JournalStatus } : j
          );
        }
        // Otherwise add fresh
        return [...prev, {
          _id: proposal._id,
          name: proposal.title,
          field: proposal.field,
          editor: proposal.proposedEditor,
          contactEmail: proposal.contactEmail,
          articles: 0,
          status: "approved" as JournalStatus,
          issn: "Pending",
          publisher: proposal.institution || "Afrika Scholar",
          boardMembers: proposal.boardMembers || [],
          submissions: 0,
          acceptanceRate: "N/A",
          avgReviewDays: 0,
          description: proposal.description,
          country: proposal.country,
          website: proposal.website,
          frequency: proposal.frequency,
        }];
      });
      setReviewProposal(null);
      toast({ title: "Journal Approved", description: `"${proposal.title}" has been approved.` });
    }
  };

  // ─── Handler: Approve from Directory (under_review → approved) ───────────
  const handleApproveFromDirectory = async (journal: Journal) => {
    const success = await patchStatus(journal._id, "approved");
    if (success) {
      setJournals(prev =>
        prev.map(j => j._id === journal._id ? { ...j, status: "approved" as JournalStatus } : j)
      );
      setModerateJournal(null);
      toast({ title: "Journal Approved", description: `"${journal.name}" has been approved.` });
    }
  };

  // ─── Handler: Reject Proposal ─────────────────────────────────────────────
  const handleRejectProposal = async (proposal: JournalProposal) => {
    const success = await patchStatus(proposal._id, "rejected");
    if (success) {
      setProposals(prev => prev.filter(p => p._id !== proposal._id));
      setRejectProposal(null);
      toast({ title: "Proposal Rejected", description: `"${proposal.title}" has been rejected.` });
    }
  };

  // ─── Filtered data ────────────────────────────────────────────────────────

  const filteredJournals = journals.filter(j => {
    const q = search.toLowerCase();
    const matchesSearch =
      j.name.toLowerCase().includes(q) ||
      j.editor.toLowerCase().includes(q) ||
      j.field.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredProposals = proposals.filter(p => {
    const q = proposalSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.proposedEditor.toLowerCase().includes(q) ||
      p.field.toLowerCase().includes(q)
    );
  });

  // ─── Metrics ──────────────────────────────────────────────────────────────

  const overviewMetrics = [
    {
      title: "Total Journals",
      value: String(journals.length),
      icon: BookOpen,
      trend: "All time",
    },
    {
      title: "Pending Proposals",
      value: String(proposals.length),
      icon: Clock,
      trend: "Awaiting review",
    },
    {
      title: "Active Journals",
      value: String(journals.filter(j => j.status === "approved" || j.status === "active").length),
      icon: UsersIcon,
      trend: "Approved journals",
    },
    {
      title: "Published Articles",
      value: "0",
      icon: FileText,
      trend: "Coming soon",
    },
  ];

  // ─── Loading ──────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading journals...</span>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Journal Management</h1>
        <p className="text-muted-foreground mt-1">
          Monitor, review, and manage journals published on Afrika Scholar.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewMetrics.map(m => <MetricCard key={m.title} {...m} />)}
      </div>

      <Tabs defaultValue="directory" className="space-y-6">
        <TabsList>
          <TabsTrigger value="directory">Journal Directory</TabsTrigger>
          <TabsTrigger value="proposals">
            Journal Proposals
            {proposals.length > 0 && (
              <span className="ml-2 inline-flex items-center justify-center h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs font-bold">
                {proposals.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── Journal Directory ── */}
        <TabsContent value="directory" className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search journals..."
                className="pl-9 w-64"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={fetchJournals}>
              Refresh
            </Button>
          </div>

          <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Journal Name</TableHead>
                  <TableHead>Field</TableHead>
                  <TableHead>Editor-in-Chief</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredJournals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No journals found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredJournals.map(j => (
                    <TableRow key={j._id}>
                      <TableCell className="font-medium">{j.name}</TableCell>
                      <TableCell className="text-muted-foreground">{j.field}</TableCell>
                      <TableCell>{j.editor}</TableCell>
                      <TableCell>{j.articles}</TableCell>

                      {/* ✅ Fixed: was empty before */}
                      <TableCell><StatusBadge status={j.status} /></TableCell>

                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 flex-wrap">
                          <Button
                            variant="ghost-accent"
                            size="sm"
                            onClick={() => setViewJournal(j)}
                          >
                            View
                          </Button>
                          <Button
                            variant="ghost-accent"
                            size="sm"
                            onClick={() => setViewBoard(j)}
                          >
                            Board
                          </Button>
                          <Button
                            variant="ghost-accent"
                            size="sm"
                            onClick={() => setModerateJournal(j)}
                          >
                            Moderate
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={actionLoading === j._id}
                            className="text-destructive hover:text-destructive"
                            onClick={() => setSuspendJournal(j)}
                          >
                            {actionLoading === j._id
                              ? <Loader2 className="h-3 w-3 animate-spin" />
                              : j.status === "suspended" ? "Reactivate" : "Suspend"
                            }
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* ── Journal Proposals ── */}
        <TabsContent value="proposals" className="space-y-4">
          <div className="relative w-fit">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search proposals..."
              className="pl-9 w-64"
              value={proposalSearch}
              onChange={e => setProposalSearch(e.target.value)}
            />
          </div>

          <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Journal Title</TableHead>
                  <TableHead>Proposed Editor</TableHead>
                  <TableHead>Field</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProposals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No proposals pending.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProposals.map(p => (
                    <TableRow key={p._id}>
                      <TableCell className="font-medium">{p.title}</TableCell>
                      <TableCell>{p.proposedEditor}</TableCell>
                      <TableCell className="text-muted-foreground">{p.field}</TableCell>
                      <TableCell className="text-muted-foreground">{p.submissionDate}</TableCell>
                      <TableCell><StatusBadge status={p.status} /></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 flex-wrap">
                          <Button
                            variant="ghost-accent"
                            size="sm"
                            onClick={() => setReviewProposal(p)}
                          >
                            Review
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={actionLoading === p._id}
                            className="text-destructive hover:text-destructive"
                            onClick={() => setRejectProposal(p)}
                          >
                            {actionLoading === p._id
                              ? <Loader2 className="h-3 w-3 animate-spin" />
                              : "Reject"
                            }
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* ── View Journal Dialog ── */}
      <Dialog open={!!viewJournal} onOpenChange={() => setViewJournal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewJournal?.name}</DialogTitle>
            <DialogDescription>{viewJournal?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Journal Information
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Publisher: </span>
                  <span className="font-medium">{viewJournal?.publisher}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Submission ID: </span>
                  <span className="font-medium font-mono">{viewJournal?.issn}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Field: </span>
                  <span className="font-medium">{viewJournal?.field}</span>
                </div>
                {viewJournal?.subDiscipline && (
                  <div>
                    <span className="text-muted-foreground">Sub-discipline: </span>
                    <span className="font-medium">{viewJournal.subDiscipline}</span>
                  </div>
                )}
                {viewJournal?.country && (
                  <div>
                    <span className="text-muted-foreground">Country: </span>
                    <span className="font-medium">{viewJournal.country}</span>
                  </div>
                )}
                {viewJournal?.frequency && (
                  <div>
                    <span className="text-muted-foreground">Frequency: </span>
                    <span className="font-medium capitalize">{viewJournal.frequency}</span>
                  </div>
                )}
                {viewJournal?.languages && (
                  <div>
                    <span className="text-muted-foreground">Languages: </span>
                    <span className="font-medium">{viewJournal.languages}</span>
                  </div>
                )}
                {viewJournal?.website && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Website: </span>
                    <a
                      href={viewJournal.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-accent underline underline-offset-2"
                    >
                      {viewJournal.website}
                    </a>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Status: </span>
                  <StatusBadge status={viewJournal?.status ?? "pending"} />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Editorial Leadership
              </h4>
              <div className="text-sm space-y-1">
                <div>
                  <span className="text-muted-foreground">Editor-in-Chief: </span>
                  <span className="font-medium">{viewJournal?.editor}</span>
                  {viewJournal?.editorTitle && (
                    <span className="text-muted-foreground"> · {viewJournal.editorTitle}</span>
                  )}
                </div>
                {viewJournal?.editorAffiliation && (
                  <div>
                    <span className="text-muted-foreground">Affiliation: </span>
                    <span className="font-medium">{viewJournal.editorAffiliation}</span>
                  </div>
                )}
                {viewJournal?.contactEmail && (
                  <div>
                    <span className="text-muted-foreground">Contact: </span>
                    <span className="font-medium">{viewJournal.contactEmail}</span>
                  </div>
                )}
              </div>
            </div>

            {viewJournal?.policies && (
              <div className="border-t pt-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Policies
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Review Type: </span>
                    <span className="font-medium capitalize">
                      {viewJournal.policies.reviewType?.replace("-", " ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">License: </span>
                    <span className="font-medium uppercase">{viewJournal.policies.license}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Embargo: </span>
                    <span className="font-medium">{viewJournal.policies.embargo}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Ref Style: </span>
                    <span className="font-medium">{viewJournal.policies.refStyle}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="border-t pt-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Ethical Commitments
              </h4>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className={`px-2 py-1 rounded-full font-medium ${viewJournal?.commitPeerReview ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                  {viewJournal?.commitPeerReview ? "✓" : "✗"} Peer Review
                </span>
                <span className={`px-2 py-1 rounded-full font-medium ${viewJournal?.commitEthics ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                  {viewJournal?.commitEthics ? "✓" : "✗"} Ethics
                </span>
                <span className={`px-2 py-1 rounded-full font-medium ${viewJournal?.commitNoPredatory ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                  {viewJournal?.commitNoPredatory ? "✓" : "✗"} Anti-Predatory
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewJournal(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── View Board Dialog ── */}
      <Dialog open={!!viewBoard} onOpenChange={() => setViewBoard(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editorial Board — {viewBoard?.name}</DialogTitle>
            <DialogDescription>Current editorial team for this journal.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                Editor-in-Chief
              </p>
              <p className="text-sm font-semibold text-card-foreground">{viewBoard?.editor}</p>
              {viewBoard?.editorTitle && (
                <p className="text-xs text-muted-foreground">{viewBoard.editorTitle}</p>
              )}
              {viewBoard?.editorAffiliation && (
                <p className="text-xs text-muted-foreground">{viewBoard.editorAffiliation}</p>
              )}
            </div>

            {viewBoard?.boardMembers && viewBoard.boardMembers.length > 0 ? (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Board Members
                </p>
                <div className="space-y-2">
                  {viewBoard.boardMembers.map((m, i) => (
                    <div key={i} className="rounded-lg bg-muted/50 p-3">
                      <p className="text-sm font-medium text-card-foreground">{m.name}</p>
                      {m.title && (
                        <p className="text-xs text-muted-foreground">{m.title}</p>
                      )}
                      {m.affiliation && (
                        <p className="text-xs text-muted-foreground">{m.affiliation}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No additional board members listed.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="accent" onClick={() => setViewBoard(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Moderate Dialog ── */}
      <Dialog open={!!moderateJournal} onOpenChange={() => setModerateJournal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Moderate — {moderateJournal?.name}</DialogTitle>
            <DialogDescription>
              Review and manage journal content and compliance.
              {moderateJournal?.status === "under_review" && (
                <span className="ml-1 text-accent font-medium">Currently under review.</span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            {/* Approve directly if under_review */}
            {moderateJournal?.status === "under_review" && (
              <Button
                className="w-full justify-start text-green-700"
                variant="outline"
                disabled={actionLoading === moderateJournal._id}
                onClick={() => moderateJournal && handleApproveFromDirectory(moderateJournal)}
              >
                {actionLoading === moderateJournal._id
                  ? <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  : null
                }
                Approve Journal
              </Button>
            )}
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => {
                toast({ title: "Content Audit Started" });
                setModerateJournal(null);
              }}
            >
              Run Content Audit
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => {
                toast({ title: "Compliance Report Generated" });
                setModerateJournal(null);
              }}
            >
              Generate Compliance Report
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => {
                toast({ title: "Reminder Sent" });
                setModerateJournal(null);
              }}
            >
              Send Editorial Guidelines Reminder
            </Button>
            <Button
              className="w-full justify-start text-destructive hover:text-destructive"
              variant="outline"
              onClick={() => {
                toast({ title: "Flagged for Internal Review" });
                setModerateJournal(null);
              }}
            >
              Flag for Internal Review
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Suspend Confirmation ── */}
      <AlertDialog open={!!suspendJournal} onOpenChange={() => setSuspendJournal(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {suspendJournal?.status === "suspended" ? "Reactivate" : "Suspend"} "{suspendJournal?.name}"?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {suspendJournal?.status === "suspended"
                ? "This will restore the journal on the platform."
                : "This will temporarily remove the journal from the platform."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionLoading === suspendJournal?._id}
              onClick={() => suspendJournal && handleSuspendToggle(suspendJournal)}
            >
              {actionLoading === suspendJournal?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              {suspendJournal?.status === "suspended" ? "Reactivate" : "Suspend"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Review Proposal Dialog ── */}
      <Dialog open={!!reviewProposal} onOpenChange={() => setReviewProposal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{reviewProposal?.title}</DialogTitle>
            <DialogDescription>
              Proposal submitted by {reviewProposal?.proposedEditor}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted-foreground">Field: </span>
                <span className="font-medium">{reviewProposal?.field}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Submitted: </span>
                <span className="font-medium">{reviewProposal?.submissionDate}</span>
              </div>
              {reviewProposal?.institution && (
                <div>
                  <span className="text-muted-foreground">Institution: </span>
                  <span className="font-medium">{reviewProposal.institution}</span>
                </div>
              )}
              {reviewProposal?.country && (
                <div>
                  <span className="text-muted-foreground">Country: </span>
                  <span className="font-medium">{reviewProposal.country}</span>
                </div>
              )}
              {reviewProposal?.frequency && (
                <div>
                  <span className="text-muted-foreground">Frequency: </span>
                  <span className="font-medium capitalize">{reviewProposal.frequency}</span>
                </div>
              )}
              {reviewProposal?.contactEmail && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">Contact: </span>
                  <span className="font-medium">{reviewProposal.contactEmail}</span>
                </div>
              )}
            </div>

            <div className="border-t pt-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Description / Scope
              </h4>
              <p className="text-sm text-card-foreground">{reviewProposal?.description}</p>
            </div>

            {reviewProposal?.boardMembers && reviewProposal.boardMembers.length > 0 && (
              <div className="border-t pt-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Board Members ({reviewProposal.boardMembers.length})
                </h4>
                <div className="space-y-1">
                  {reviewProposal.boardMembers.map((m, i) => (
                    <div key={i} className="text-sm">
                      <span className="font-medium">{m.name}</span>
                      {m.title && <span className="text-muted-foreground"> · {m.title}</span>}
                      {m.affiliation && <span className="text-muted-foreground"> · {m.affiliation}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Ethical Commitments
              </h4>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className={`px-2 py-1 rounded-full font-medium ${reviewProposal?.commitPeerReview ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                  {reviewProposal?.commitPeerReview ? "✓" : "✗"} Peer Review
                </span>
                <span className={`px-2 py-1 rounded-full font-medium ${reviewProposal?.commitEthics ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                  {reviewProposal?.commitEthics ? "✓" : "✗"} Ethics
                </span>
                <span className={`px-2 py-1 rounded-full font-medium ${reviewProposal?.commitNoPredatory ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                  {reviewProposal?.commitNoPredatory ? "✓" : "✗"} Anti-Predatory
                </span>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewProposal(null)}>Cancel</Button>
            <Button
              variant="outline"
              disabled={actionLoading === reviewProposal?._id}
              onClick={() => reviewProposal && handleMarkUnderReview(reviewProposal)}
            >
              {actionLoading === reviewProposal?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              Mark Under Review
            </Button>
            <Button
              variant="accent"
              disabled={actionLoading === reviewProposal?._id}
              onClick={() => reviewProposal && handleApproveProposal(reviewProposal)}
            >
              {actionLoading === reviewProposal?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              Approve Journal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Reject Proposal Confirmation ── */}
      <AlertDialog open={!!rejectProposal} onOpenChange={() => setRejectProposal(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject "{rejectProposal?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This will reject the proposal by {rejectProposal?.proposedEditor}. They will be notified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionLoading === rejectProposal?._id}
              onClick={() => rejectProposal && handleRejectProposal(rejectProposal)}
            >
              {actionLoading === rejectProposal?._id
                ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                : null
              }
              Reject Proposal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
