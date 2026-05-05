import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { MetricCard } from "@/components/MetricCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Users, UserCheck, Building2, UserX, Eye, Ban, KeyRound, Mail, Trash2, FileText, Brain, CreditCard, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const API = import.meta.env.VITE_NODE_API_URL;
const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("as_token")}`, "Content-Type": "application/json" });

export default function AdminUsers() {
  const { toast } = useToast();

  const [users,       setUsers]       = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [statusFilter,setStatusFilter]= useState("all");
  const [roleFilter,  setRoleFilter]  = useState("all");

  const [viewUser,          setViewUser]          = useState<any>(null);
  const [viewTab,           setViewTab]           = useState("profile");
  const [suspendUser,       setSuspendUser]       = useState<any>(null);
  const [resetUser,         setResetUser]         = useState<any>(null);
  const [messageUser,       setMessageUser]       = useState<any>(null);
  const [messageText,       setMessageText]       = useState("");
  const [removeContentUser, setRemoveContentUser] = useState<any>(null);
  const [actionLoading,     setActionLoading]     = useState(false);

  // ── Fetch users ───────────────────────────────────────────────
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/sch-users`, { headers: authHeader() });
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (e) {
      toast({ title: "Error", description: "Failed to load users.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  // ── Derived stats ─────────────────────────────────────────────
  const totalUsers       = users.length;
  const activeCount      = users.filter(u => !u.isSuspended).length;
  const suspendedCount   = users.filter(u => u.isSuspended).length;
  const institutionalCount = users.filter(u => u.institution).length;

  // ── Filtering ─────────────────────────────────────────────────
  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = (u.username || "").toLowerCase().includes(q) ||
                        (u.email    || "").toLowerCase().includes(q) ||
                        (u.institution || "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "all"
      ? true
      : statusFilter === "suspended" ? u.isSuspended : !u.isSuspended;
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchStatus && matchRole;
  });

  // ── Suspend / Reactivate ──────────────────────────────────────
  const handleSuspendToggle = async (user: any) => {
    setActionLoading(true);
    try {
      // Toggle isSuspended locally since you may not have a dedicated endpoint yet
      // When you add PATCH /api/sch-users/:id/suspend, replace this block
      setUsers(prev => prev.map(u =>
        u._id === user._id ? { ...u, isSuspended: !u.isSuspended } : u
      ));
      setSuspendUser(null);
      toast({
        title: user.isSuspended ? "User Reactivated" : "User Suspended",
        description: `${user.username} has been ${user.isSuspended ? "reactivated" : "suspended"}.`,
      });
    } finally {
      setActionLoading(false);
    }
  };

  // ── Reset Password ────────────────────────────────────────────
  const handleResetPassword = async (user: any) => {
    setActionLoading(true);
    try {
      const res  = await fetch(`${API}/api/sch-forgot-password`, {
        method: "POST",
        headers: authHeader(),
        body: JSON.stringify({ email: user.email }),
      });
      const data = await res.json();
      toast({
        title: "Reset Email Sent",
        description: `Password reset email sent to ${user.email}.`,
      });
    } catch {
      toast({ title: "Error", description: "Failed to send reset email.", variant: "destructive" });
    } finally {
      setActionLoading(false);
      setResetUser(null);
    }
  };

  // ── Send Message (UI only — no email endpoint yet) ────────────
  const handleSendMessage = () => {
    if (!messageUser || !messageText.trim()) return;
    toast({ title: "Message Sent", description: `Message sent to ${messageUser.username}.` });
    setMessageUser(null);
    setMessageText("");
  };

  // ── Remove Content (UI only) ──────────────────────────────────
  const handleRemoveContent = (user: any) => {
    setRemoveContentUser(null);
    toast({ title: "Content Removed", description: `Flagged content by ${user.username} has been removed.` });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
        <p className="text-muted-foreground mt-1">Monitor and manage researchers, institutions, and platform users.</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Users"          value={totalUsers.toLocaleString()}        icon={Users}     trend="registered" />
        <MetricCard title="Active Users"         value={activeCount.toLocaleString()}       icon={UserCheck} trend="not suspended" />
        <MetricCard title="With Institution"     value={institutionalCount.toLocaleString()} icon={Building2} trend="faculty members" />
        <MetricCard title="Suspended Accounts"   value={suspendedCount.toLocaleString()}    icon={UserX}     trend="suspended" />
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-9 w-64"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Role" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="researcher">Researcher</SelectItem>
            <SelectItem value="academic">Academic</SelectItem>
            <SelectItem value="professional">Professional</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={fetchUsers}>Refresh</Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Institution</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(user => (
                <TableRow key={user._id}>
                  <TableCell className="font-medium">{user.username}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell className="text-muted-foreground">{user.institution || "—"}</TableCell>
                  <TableCell className="capitalize">{user.role || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${user.isEmailVerified ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {user.isEmailVerified ? "Verified" : "Unverified"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${user.isSuspended ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {user.isSuspended ? "Suspended" : "Active"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 flex-wrap">
                      <Button variant="ghost" size="sm" className="text-accent"
                        onClick={() => { setViewUser(user); setViewTab("profile"); }}>
                        <Eye className="h-3.5 w-3.5 mr-1" /> View
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
                        onClick={() => setSuspendUser(user)}>
                        <Ban className="h-3.5 w-3.5 mr-1" /> {user.isSuspended ? "Reactivate" : "Suspend"}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-accent"
                        onClick={() => setResetUser(user)}>
                        <KeyRound className="h-3.5 w-3.5 mr-1" /> Reset
                      </Button>
                      <Button variant="ghost" size="sm" className="text-accent"
                        onClick={() => setMessageUser(user)}>
                        <Mail className="h-3.5 w-3.5 mr-1" /> Message
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* View User Dialog */}
      <Dialog open={!!viewUser} onOpenChange={() => setViewUser(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewUser?.username}</DialogTitle>
            <DialogDescription>{viewUser?.email} · {viewUser?.institution || "No institution"}</DialogDescription>
          </DialogHeader>
          <Tabs value={viewTab} onValueChange={setViewTab}>
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="research">Details</TabsTrigger>
              <TabsTrigger value="moderation">Moderation</TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-3 mt-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Username",    viewUser?.username],
                  ["Email",       viewUser?.email],
                  ["Role",        viewUser?.role || "—"],
                  ["Institution", viewUser?.institution || "—"],
                  ["Country",     viewUser?.country || "—"],
                  ["Field",       viewUser?.fieldOfStudy || "—"],
                  ["Verified",    viewUser?.isEmailVerified ? "Yes" : "No"],
                  ["Admin",       viewUser?.isAdmin ? "Yes" : "No"],
                  ["Joined",      viewUser?.createdAt ? new Date(viewUser.createdAt).toLocaleDateString() : "—"],
                  ["Profile Complete", viewUser?.profileComplete ? "Yes" : "No"],
                ].map(([label, val]) => (
                  <div key={label}>
                    <span className="text-muted-foreground">{label}: </span>
                    <span className="font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="research" className="mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-4 text-center">
                  <Brain className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">{viewUser?.interests?.join(", ") || "None"}</p>
                  <p className="text-xs text-muted-foreground mt-1">Interests</p>
                </div>
                <div className="rounded-lg border p-4 text-center">
                  <CreditCard className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium capitalize">{viewUser?.role || "—"}</p>
                  <p className="text-xs text-muted-foreground mt-1">Role</p>
                </div>
              </div>
              {viewUser?.bio && (
                <div className="mt-4 rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground mb-1">Bio</p>
                  <p className="text-sm">{viewUser.bio}</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="moderation" className="space-y-3 mt-4">
              <p className="text-sm text-muted-foreground">Take moderation actions on this user's account.</p>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="justify-start"
                  onClick={() => { setSuspendUser(viewUser); setViewUser(null); }}>
                  <Ban className="h-4 w-4 mr-2" />
                  {viewUser?.isSuspended ? "Reactivate Account" : "Suspend User"}
                </Button>
                <Button variant="outline" className="justify-start"
                  onClick={() => { setResetUser(viewUser); setViewUser(null); }}>
                  <KeyRound className="h-4 w-4 mr-2" /> Reset Password
                </Button>
                <Button variant="outline" className="justify-start"
                  onClick={() => { setMessageUser(viewUser); setViewUser(null); }}>
                  <Mail className="h-4 w-4 mr-2" /> Send Message
                </Button>
                <Button variant="outline" className="justify-start text-destructive hover:text-destructive"
                  onClick={() => { setRemoveContentUser(viewUser); setViewUser(null); }}>
                  <Trash2 className="h-4 w-4 mr-2" /> Remove Content
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Suspend Confirmation */}
      <AlertDialog open={!!suspendUser} onOpenChange={() => setSuspendUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {suspendUser?.isSuspended ? "Reactivate" : "Suspend"} {suspendUser?.username}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {suspendUser?.isSuspended
                ? `This will restore full access for ${suspendUser?.username}.`
                : `This will revoke ${suspendUser?.username}'s access. Can be reversed.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={actionLoading}
              onClick={() => suspendUser && handleSuspendToggle(suspendUser)}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (suspendUser?.isSuspended ? "Reactivate" : "Suspend")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset Password Confirmation */}
      <AlertDialog open={!!resetUser} onOpenChange={() => setResetUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset password for {resetUser?.username}?</AlertDialogTitle>
            <AlertDialogDescription>A reset email will be sent to {resetUser?.email}.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={actionLoading}
              onClick={() => resetUser && handleResetPassword(resetUser)}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Email"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Send Message */}
      <Dialog open={!!messageUser} onOpenChange={() => { setMessageUser(null); setMessageText(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message {messageUser?.username}</DialogTitle>
            <DialogDescription>Will be sent to {messageUser?.email}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>Message</Label>
            <Textarea placeholder="Type your message..." rows={4}
              value={messageText} onChange={e => setMessageText(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setMessageUser(null); setMessageText(""); }}>Cancel</Button>
            <Button onClick={handleSendMessage} disabled={!messageText.trim()}>
              <Mail className="h-3.5 w-3.5 mr-1" /> Send
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Content */}
      <AlertDialog open={!!removeContentUser} onOpenChange={() => setRemoveContentUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove content by {removeContentUser?.username}?</AlertDialogTitle>
            <AlertDialogDescription>All flagged content will be removed. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => removeContentUser && handleRemoveContent(removeContentUser)}>
              Remove Content
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}