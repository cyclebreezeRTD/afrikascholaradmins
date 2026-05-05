// import { useState } from "react";
// import { MetricCard } from "@/components/MetricCard";
// import { Button } from "@/components/ui/button";
// import { StatusBadge } from "@/components/StatusBadge";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { CreditCard, Users, Coins, Building2, Search, Eye, Download, RotateCcw, FileText, XCircle, Settings } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { useToast } from "@/hooks/use-toast";

// type TxStatus = "paid" | "pending" | "refunded";

// interface Transaction {
//   id: string;
//   user: string;
//   type: string;
//   amount: string;
//   method: string;
//   date: string;
//   status: TxStatus;
// }

// interface Subscription {
//   id: string;
//   user: string;
//   plan: string;
//   price: string;
//   renewalDate: string;
//   status: "active" | "pending" | "suspended";
// }

// interface InstitutionalBill {
//   id: string;
//   institution: string;
//   plan: string;
//   seats: number;
//   amount: string;
//   renewalDate: string;
// }

// const initialTransactions: Transaction[] = [
//   { id: "TXN-23490", user: "Dr. Fatima Bello", type: "Publeesh Pro Subscription", amount: "₦15,000", method: "Paystack", date: "Feb 20, 2026", status: "paid" },
//   { id: "TXN-23491", user: "Dr. Ahmed Musa", type: "AI Credit Purchase", amount: "₦10,000", method: "Paystack", date: "Mar 2, 2026", status: "paid" },
//   { id: "TXN-23492", user: "Dr. Kofi Mensah", type: "Publeesh Pro Subscription", amount: "₦12,000", method: "Paystack", date: "Mar 3, 2026", status: "paid" },
//   { id: "TXN-23493", user: "Prof. Chidi Okonkwo", type: "Journal Subscription", amount: "₦8,000", method: "Paystack", date: "Mar 4, 2026", status: "paid" },
//   { id: "TXN-23494", user: "Dr. Kwame Asante", type: "AI Credit Purchase", amount: "₦5,000", method: "Paystack", date: "Mar 5, 2026", status: "pending" },
//   { id: "TXN-23495", user: "University of Lagos", type: "Enterprise Plan Payment", amount: "₦1,500,000", method: "Bank Transfer", date: "Mar 1, 2026", status: "paid" },
//   { id: "TXN-23496", user: "Dr. Wanjiku Mwangi", type: "Advisory Service Payment", amount: "₦25,000", method: "Paystack", date: "Mar 6, 2026", status: "paid" },
//   { id: "TXN-23497", user: "Dr. Amina Bello", type: "AI Credit Purchase", amount: "₦3,000", method: "Paystack", date: "Mar 7, 2026", status: "paid" },
//   { id: "TXN-23498", user: "Mr. Daniel Osei", type: "Advisory Service Payment", amount: "₦30,000", method: "Paystack", date: "Mar 8, 2026", status: "refunded" },
// ];

// const subscriptions: Subscription[] = [
//   { id: "SUB-001", user: "Dr. Kofi Mensah", plan: "Publeesh Pro", price: "₦12,000 / year", renewalDate: "Aug 2026", status: "active" },
//   { id: "SUB-002", user: "Dr. Amina Bello", plan: "Publeesh Pro", price: "₦12,000 / year", renewalDate: "Jan 2027", status: "active" },
//   { id: "SUB-003", user: "Dr. Fatima Bello", plan: "Publeesh Pro", price: "₦15,000 / year", renewalDate: "Feb 2027", status: "active" },
//   { id: "SUB-004", user: "Prof. Chidi Okonkwo", plan: "Publeesh Free", price: "₦0", renewalDate: "—", status: "active" },
//   { id: "SUB-005", user: "Dr. Wanjiku Mwangi", plan: "Publeesh Pro", price: "₦12,000 / year", renewalDate: "Dec 2026", status: "active" },
//   { id: "SUB-006", user: "Dr. Kwame Asante", plan: "Publeesh Pro", price: "₦12,000 / year", renewalDate: "Nov 2026", status: "suspended" },
// ];

// const institutionalBills: InstitutionalBill[] = [
//   { id: "INS-001", institution: "University of Lagos", plan: "Enterprise Research Access", seats: 50, amount: "₦1,500,000", renewalDate: "Jul 2026" },
//   { id: "INS-002", institution: "University of Ghana", plan: "Enterprise Research Access", seats: 60, amount: "₦1,800,000", renewalDate: "Oct 2026" },
//   { id: "INS-003", institution: "University of Cape Town", plan: "Enterprise Premium", seats: 80, amount: "₦2,400,000", renewalDate: "Jun 2026" },
//   { id: "INS-004", institution: "Makerere University", plan: "Institutional Standard", seats: 35, amount: "₦900,000", renewalDate: "Dec 2026" },
//   { id: "INS-005", institution: "University of Nairobi", plan: "Enterprise Research Access", seats: 45, amount: "₦1,350,000", renewalDate: "Sep 2026" },
// ];

// const reportTypes = [
//   { name: "Monthly Revenue Report", description: "Revenue breakdown by category for the current month" },
//   { name: "Subscription Growth Report", description: "Subscription trends and growth metrics" },
//   { name: "AI Credit Sales Report", description: "AI credit purchase activity and revenue" },
//   { name: "Institutional Billing Report", description: "Enterprise plan payments and renewals" },
// ];

// export default function AdminBilling() {
//   const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [typeFilter, setTypeFilter] = useState("all");
//   const [activeTab, setActiveTab] = useState("transactions");
//   const [viewTx, setViewTx] = useState<Transaction | null>(null);
//   const [refundTx, setRefundTx] = useState<Transaction | null>(null);
//   const [cancelSub, setCancelSub] = useState<Subscription | null>(null);
//   const [viewInsBill, setViewInsBill] = useState<InstitutionalBill | null>(null);
//   const { toast } = useToast();

//   const filteredTx = transactions.filter(t => {
//     const matchesSearch = t.user.toLowerCase().includes(search.toLowerCase()) || t.id.toLowerCase().includes(search.toLowerCase());
//     const matchesStatus = statusFilter === "all" || t.status === statusFilter;
//     const matchesType = typeFilter === "all" || t.type === typeFilter;
//     return matchesSearch && matchesStatus && matchesType;
//   });

//   const handleRefund = (tx: Transaction) => {
//     setTransactions(prev => prev.map(t => t.id === tx.id ? { ...t, status: "refunded" as TxStatus } : t));
//     setRefundTx(null);
//     toast({ title: "Refund Processed", description: `${tx.amount} refunded to ${tx.user} via ${tx.method}.` });
//   };

//   const handleCancelSub = (sub: Subscription) => {
//     setCancelSub(null);
//     toast({ title: "Subscription Cancelled", description: `${sub.user}'s ${sub.plan} subscription has been cancelled.` });
//   };

//   const handleDownload = (type: string, format: string) => {
//     toast({ title: `${format} Export Started`, description: `Generating ${type} as ${format}...` });
//   };

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div>
//         <h1 className="text-2xl font-bold text-foreground">Billing & Payments</h1>
//         <p className="text-muted-foreground mt-1">Monitor subscriptions, payments, and financial activity on the platform.</p>
//       </div>

//       {/* Metrics */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         <MetricCard title="Total Revenue" value="₦18,450,000" icon={CreditCard} trend="+22% this month" />
//         <MetricCard title="Active Subscriptions" value="2,430" icon={Users} trend="subscriptions" />
//         <MetricCard title="AI Credit Purchases" value="₦3,200,000" icon={Coins} trend="credit revenue" />
//         <MetricCard title="Institutional Plans" value="27" icon={Building2} trend="enterprise institutions" />
//       </div>

//       {/* Main Tabs */}
//       <Tabs value={activeTab} onValueChange={setActiveTab}>
//         <TabsList>
//           <TabsTrigger value="transactions">Recent Transactions</TabsTrigger>
//           <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
//           <TabsTrigger value="institutional">Institutional Billing</TabsTrigger>
//           <TabsTrigger value="reports">Financial Reports</TabsTrigger>
//         </TabsList>

//         {/* Transactions Tab */}
//         <TabsContent value="transactions" className="space-y-4 mt-4">
//           <div className="flex items-center gap-3 flex-wrap">
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input placeholder="Search transactions..." className="pl-9 w-64" value={search} onChange={e => setSearch(e.target.value)} />
//             </div>
//             <Select value={statusFilter} onValueChange={setStatusFilter}>
//               <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="all">All Statuses</SelectItem>
//                 <SelectItem value="paid">Paid</SelectItem>
//                 <SelectItem value="pending">Pending</SelectItem>
//                 <SelectItem value="refunded">Refunded</SelectItem>
//               </SelectContent>
//             </Select>
//             <Select value={typeFilter} onValueChange={setTypeFilter}>
//               <SelectTrigger className="w-52"><SelectValue placeholder="Type" /></SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="all">All Types</SelectItem>
//                 <SelectItem value="Publeesh Pro Subscription">Publeesh Subscription</SelectItem>
//                 <SelectItem value="AI Credit Purchase">AI Credits</SelectItem>
//                 <SelectItem value="Journal Subscription">Journal Subscription</SelectItem>
//                 <SelectItem value="Enterprise Plan Payment">Enterprise Plan</SelectItem>
//                 <SelectItem value="Advisory Service Payment">Advisory Service</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>User</TableHead>
//                   <TableHead>Transaction Type</TableHead>
//                   <TableHead>Amount</TableHead>
//                   <TableHead>Payment Method</TableHead>
//                   <TableHead>Date</TableHead>
//                   <TableHead>Status</TableHead>
//                   <TableHead className="text-right">Actions</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {filteredTx.map(t => (
//                   <TableRow key={t.id}>
//                     <TableCell className="font-medium">{t.user}</TableCell>
//                     <TableCell className="text-muted-foreground">{t.type}</TableCell>
//                     <TableCell className="font-medium">{t.amount}</TableCell>
//                     <TableCell className="text-muted-foreground">{t.method}</TableCell>
//                     <TableCell className="text-muted-foreground">{t.date}</TableCell>
//                     <TableCell><StatusBadge status={t.status} /></TableCell>
//                     <TableCell className="text-right">
//                       <div className="flex justify-end gap-1">
//                         <Button variant="ghost-accent" size="sm" onClick={() => setViewTx(t)}>
//                           <Eye className="h-3.5 w-3.5 mr-1" /> View
//                         </Button>
//                         <Button variant="ghost-accent" size="sm" onClick={() => toast({ title: "Invoice Downloaded", description: `Invoice for ${t.id} downloaded.` })}>
//                           <Download className="h-3.5 w-3.5 mr-1" /> Invoice
//                         </Button>
//                         <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setRefundTx(t)} disabled={t.status === "refunded"}>
//                           <RotateCcw className="h-3.5 w-3.5 mr-1" /> Refund
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//                 {filteredTx.length === 0 && (
//                   <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No transactions found.</TableCell></TableRow>
//                 )}
//               </TableBody>
//             </Table>
//           </div>
//         </TabsContent>

//         {/* Subscriptions Tab */}
//         <TabsContent value="subscriptions" className="space-y-4 mt-4">
//           <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>User</TableHead>
//                   <TableHead>Subscription Plan</TableHead>
//                   <TableHead>Price</TableHead>
//                   <TableHead>Renewal Date</TableHead>
//                   <TableHead>Status</TableHead>
//                   <TableHead className="text-right">Actions</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {subscriptions.map(s => (
//                   <TableRow key={s.id}>
//                     <TableCell className="font-medium">{s.user}</TableCell>
//                     <TableCell>{s.plan}</TableCell>
//                     <TableCell className="font-medium">{s.price}</TableCell>
//                     <TableCell className="text-muted-foreground">{s.renewalDate}</TableCell>
//                     <TableCell><StatusBadge status={s.status} /></TableCell>
//                     <TableCell className="text-right">
//                       <div className="flex justify-end gap-1">
//                         <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setCancelSub(s)} disabled={s.status === "suspended"}>
//                           <XCircle className="h-3.5 w-3.5 mr-1" /> Cancel
//                         </Button>
//                         <Button variant="ghost-accent" size="sm" onClick={() => toast({ title: "Plan Modification", description: `Modify plan flow initiated for ${s.user}.` })}>
//                           <Settings className="h-3.5 w-3.5 mr-1" /> Modify
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </div>
//         </TabsContent>

//         {/* Institutional Billing Tab */}
//         <TabsContent value="institutional" className="space-y-4 mt-4">
//           <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Institution</TableHead>
//                   <TableHead>Plan</TableHead>
//                   <TableHead>Seats Purchased</TableHead>
//                   <TableHead>Payment Amount</TableHead>
//                   <TableHead>Renewal Date</TableHead>
//                   <TableHead className="text-right">Actions</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {institutionalBills.map(b => (
//                   <TableRow key={b.id}>
//                     <TableCell className="font-medium">{b.institution}</TableCell>
//                     <TableCell className="text-muted-foreground">{b.plan}</TableCell>
//                     <TableCell>{b.seats}</TableCell>
//                     <TableCell className="font-medium">{b.amount}</TableCell>
//                     <TableCell className="text-muted-foreground">{b.renewalDate}</TableCell>
//                     <TableCell className="text-right">
//                       <div className="flex justify-end gap-1">
//                         <Button variant="ghost-accent" size="sm" onClick={() => setViewInsBill(b)}>
//                           <FileText className="h-3.5 w-3.5 mr-1" /> Invoice
//                         </Button>
//                         <Button variant="ghost-accent" size="sm" onClick={() => toast({ title: "Renewal Initiated", description: `Renewal process started for ${b.institution}.` })}>
//                           <RotateCcw className="h-3.5 w-3.5 mr-1" /> Renew
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </div>
//         </TabsContent>

//         {/* Financial Reports Tab */}
//         <TabsContent value="reports" className="space-y-4 mt-4">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {reportTypes.map(report => (
//               <div key={report.name} className="rounded-xl bg-card border shadow-sm p-5 space-y-3">
//                 <div>
//                   <h3 className="font-semibold text-foreground">{report.name}</h3>
//                   <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
//                 </div>
//                 <div className="flex gap-2">
//                   <Button variant="accent" size="sm" onClick={() => handleDownload(report.name, "PDF")}>
//                     <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
//                   </Button>
//                   <Button variant="outline" size="sm" onClick={() => handleDownload(report.name, "CSV")}>
//                     <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
//                   </Button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </TabsContent>
//       </Tabs>

//       {/* View Transaction Dialog */}
//       <Dialog open={!!viewTx} onOpenChange={() => setViewTx(null)}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Transaction Details</DialogTitle>
//             <DialogDescription>Transaction {viewTx?.id}</DialogDescription>
//           </DialogHeader>
//           <div className="grid grid-cols-2 gap-4 text-sm py-4">
//             <div><span className="text-muted-foreground">Transaction ID:</span> <span className="font-medium">{viewTx?.id}</span></div>
//             <div><span className="text-muted-foreground">User:</span> <span className="font-medium">{viewTx?.user}</span></div>
//             <div><span className="text-muted-foreground">Type:</span> <span className="font-medium">{viewTx?.type}</span></div>
//             <div><span className="text-muted-foreground">Payment Method:</span> <span className="font-medium">{viewTx?.method}</span></div>
//             <div><span className="text-muted-foreground">Amount:</span> <span className="font-medium">{viewTx?.amount}</span></div>
//             <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{viewTx?.date}</span></div>
//             <div><span className="text-muted-foreground">Status:</span> {viewTx && <StatusBadge status={viewTx.status} />}</div>
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => { toast({ title: "Receipt Downloaded", description: `Receipt for ${viewTx?.id} downloaded.` }); setViewTx(null); }}>
//               <Download className="h-3.5 w-3.5 mr-1" /> Download Receipt
//             </Button>
//             <Button variant="destructive" onClick={() => { if (viewTx) { setRefundTx(viewTx); setViewTx(null); } }} disabled={viewTx?.status === "refunded"}>
//               <RotateCcw className="h-3.5 w-3.5 mr-1" /> Refund Payment
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* Refund Confirmation */}
//       <AlertDialog open={!!refundTx} onOpenChange={() => setRefundTx(null)}>
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Refund {refundTx?.amount} to {refundTx?.user}?</AlertDialogTitle>
//             <AlertDialogDescription>This will process a refund via {refundTx?.method} for the {refundTx?.type}. This action cannot be undone.</AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel>Cancel</AlertDialogCancel>
//             <AlertDialogAction onClick={() => refundTx && handleRefund(refundTx)}>Process Refund</AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>

//       {/* Cancel Subscription Confirmation */}
//       <AlertDialog open={!!cancelSub} onOpenChange={() => setCancelSub(null)}>
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Cancel {cancelSub?.user}'s subscription?</AlertDialogTitle>
//             <AlertDialogDescription>This will cancel {cancelSub?.user}'s {cancelSub?.plan} subscription ({cancelSub?.price}). They will lose access at the end of their current billing period.</AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel>Cancel</AlertDialogCancel>
//             <AlertDialogAction onClick={() => cancelSub && handleCancelSub(cancelSub)}>Cancel Subscription</AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>

//       {/* Institutional Invoice Dialog */}
//       <Dialog open={!!viewInsBill} onOpenChange={() => setViewInsBill(null)}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Institutional Invoice</DialogTitle>
//             <DialogDescription>{viewInsBill?.institution}</DialogDescription>
//           </DialogHeader>
//           <div className="grid grid-cols-2 gap-4 text-sm py-4">
//             <div><span className="text-muted-foreground">Institution:</span> <span className="font-medium">{viewInsBill?.institution}</span></div>
//             <div><span className="text-muted-foreground">Plan:</span> <span className="font-medium">{viewInsBill?.plan}</span></div>
//             <div><span className="text-muted-foreground">Seats:</span> <span className="font-medium">{viewInsBill?.seats}</span></div>
//             <div><span className="text-muted-foreground">Amount:</span> <span className="font-medium">{viewInsBill?.amount}</span></div>
//             <div><span className="text-muted-foreground">Renewal:</span> <span className="font-medium">{viewInsBill?.renewalDate}</span></div>
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => { toast({ title: "Invoice Downloaded", description: `Invoice downloaded for ${viewInsBill?.institution}.` }); setViewInsBill(null); }}>
//               <Download className="h-3.5 w-3.5 mr-1" /> Download Invoice
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }
import { useState, useEffect, useCallback } from "react";
import { MetricCard } from "@/components/MetricCard";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  CreditCard, Users, Coins, Search, Eye, RotateCcw, RefreshCw,
  Loader2, AlertTriangle, CheckCircle2, Clock, XCircle, Ban,
  DollarSign, Hash, FileText, Mail, Calendar, TrendingUp,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// ─── CONFIG ───────────────────────────────────────────────────────────────────

const API = import.meta.env.VITE_NODE_API_URL;

const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("as_token")}`,
  "Content-Type": "application/json",
});

// ─── TYPES ────────────────────────────────────────────────────────────────────

type PaystackStatus = "pending" | "success" | "failed" | "abandoned";
type AccessStatus   = "pending" | "active" | "expired" | "refunded";

interface SchPayment {
  _id: string;

  // User
  userId?: string | { _id: string; name?: string; email?: string };
  email: string;

  // Article
  articleId: string;
  articleTitle: string;

  // Payment
  amount: number;         // in USD cents
  currency: string;
  reference: string;
  accessCode?: string;
  authorizationUrl?: string;
  paystackStatus: PaystackStatus;
  status: AccessStatus;

  // Access
  accessGrantedAt?: string | null;
  verifiedAt?: string | null;
  webhookData?: any;

  createdAt: string;
  updatedAt: string;
}

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchAllPayments(): Promise<SchPayment[]> {
  const res = await fetch(`${API}/api/payments/all`, { headers: authHeader() });
  if (!res.ok) throw new Error(`HTTP ${res.status} – ${await res.text()}`);
  const data = await res.json();

  if (import.meta.env.DEV) console.log("[AdminBilling] GET /api/payments/all →", data);

  if (Array.isArray(data)) return data;
  for (const key of ["payments", "data", "results", "transactions"]) {
    if (Array.isArray(data[key])) return data[key];
  }
  if (data._id) return [data];
  return [];
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/** Convert cents to formatted currency string */
function formatAmount(cents: number, currency = "USD") {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, minimumFractionDigits: 2,
  }).format(dollars);
}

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

function PaystackBadge({ status }: { status: PaystackStatus }) {
  const map: Record<PaystackStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    success:   { label: "Success",   variant: "default" },
    pending:   { label: "Pending",   variant: "secondary" },
    failed:    { label: "Failed",    variant: "destructive" },
    abandoned: { label: "Abandoned", variant: "outline" },
  };
  const { label, variant } = map[status] ?? { label: status, variant: "secondary" };
  return <Badge variant={variant}>{label}</Badge>;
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

// ─── STAT HELPERS ─────────────────────────────────────────────────────────────

function sumCents(payments: SchPayment[], filter?: (p: SchPayment) => boolean) {
  return payments
    .filter(filter ?? (() => true))
    .reduce((acc, p) => acc + (p.amount ?? 0), 0);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

export default function AdminBilling() {
  const { toast } = useToast();

  const [payments, setPayments]           = useState<SchPayment[]>([]);
  const [loading, setLoading]             = useState(true);
  const [fetchError, setFetchError]       = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch]               = useState("");
  const [statusFilter, setStatusFilter]   = useState("all");
  const [psFilter, setPsFilter]           = useState("all");   // paystackStatus filter
  const [activeTab, setActiveTab]         = useState("transactions");

  const [viewPayment, setViewPayment]     = useState<SchPayment | null>(null);
  const [refundTarget, setRefundTarget]   = useState<SchPayment | null>(null);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadPayments = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      setPayments(await fetchAllPayments());
    } catch (e: any) {
      const msg = e.message || "Failed to load payments.";
      setFetchError(msg);
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadPayments(); }, [loadPayments]);

  // ── Computed Stats ────────────────────────────────────────────────────────
  const totalRevenueCents    = sumCents(payments, p => p.paystackStatus === "success");
  const activeCount          = payments.filter(p => p.status === "active").length;
  const pendingCount         = payments.filter(p => p.status === "pending").length;
  const refundedCount        = payments.filter(p => p.status === "refunded").length;
  const successCount         = payments.filter(p => p.paystackStatus === "success").length;
  const failedCount          = payments.filter(p => p.paystackStatus === "failed" || p.paystackStatus === "abandoned").length;
  const uniqueArticles       = new Set(payments.map(p => p.articleId)).size;
  const uniqueEmails         = new Set(payments.map(p => p.email)).size;

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = payments.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      p.email.toLowerCase().includes(q) ||
      p.reference.toLowerCase().includes(q) ||
      p.articleTitle.toLowerCase().includes(q) ||
      p.articleId.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchPs     = psFilter === "all"     || p.paystackStatus === psFilter;
    return matchSearch && matchStatus && matchPs;
  });

  // ── Refund (optimistic — marks status locally; real refund via Paystack dashboard) ──
  const handleRefund = (payment: SchPayment) => {
    setActionLoading(true);
    // Optimistic update — your backend may have a refund endpoint to call here
    setPayments(prev =>
      prev.map(p => p._id === payment._id ? { ...p, status: "refunded" as AccessStatus } : p)
    );
    if (viewPayment?._id === payment._id)
      setViewPayment(prev => prev ? { ...prev, status: "refunded" } : null);
    setRefundTarget(null);
    setActionLoading(false);
    toast({
      title: "Marked as Refunded",
      description: `${payment.reference} — ${formatAmount(payment.amount, payment.currency)} marked refunded. Process the actual refund via your Paystack dashboard.`,
    });
  };

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Billing & Payments</h1>
          <p className="text-muted-foreground mt-1">
            Monitor article purchase payments and financial activity on the platform.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadPayments} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {/* Error Banner */}
      {fetchError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Failed to load payments</p>
            <p className="text-xs mt-0.5 font-mono">{fetchError}</p>
          </div>
        </div>
      )}

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="group hover:shadow-md transition-all duration-200">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                {loading
                  ? <div className="h-8 w-24 bg-muted animate-pulse rounded" />
                  : <p className="text-2xl font-bold text-card-foreground">{formatAmount(totalRevenueCents)}</p>}
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-success" />
                  <span className="text-xs text-muted-foreground">verified payments</span>
                </div>
              </div>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-md transition-all duration-200">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Active Access</p>
                {loading
                  ? <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                  : <p className="text-2xl font-bold text-card-foreground">{activeCount}</p>}
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-success" />
                  <span className="text-xs text-muted-foreground">articles unlocked</span>
                </div>
              </div>
              <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-md transition-all duration-200">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Pending</p>
                {loading
                  ? <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                  : <p className="text-2xl font-bold text-card-foreground">{pendingCount}</p>}
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-warning" />
                  <span className="text-xs text-muted-foreground">awaiting verification</span>
                </div>
              </div>
              <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-md transition-all duration-200">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Unique Buyers</p>
                {loading
                  ? <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                  : <p className="text-2xl font-bold text-card-foreground">{uniqueEmails}</p>}
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-success" />
                  <span className="text-xs text-muted-foreground">distinct emails</span>
                </div>
              </div>
              <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center shrink-0">
                <Coins className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metric Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Successful",  value: successCount,   icon: CheckCircle2, color: "text-success" },
          { label: "Failed / Abandoned", value: failedCount, icon: XCircle, color: "text-destructive" },
          { label: "Refunded",    value: refundedCount,  icon: RotateCcw, color: "text-warning" },
          { label: "Articles Sold", value: uniqueArticles, icon: FileText, color: "text-primary" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${color} shrink-0`} />
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-lg font-bold text-card-foreground">
                    {loading ? "—" : value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="transactions">All Transactions</TabsTrigger>
          <TabsTrigger value="active">
            Active Access
            {!loading && activeCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-success text-white text-[10px] font-bold">
                {activeCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            {!loading && pendingCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-warning text-white text-[10px] font-bold">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="issues">Issues</TabsTrigger>
        </TabsList>

        {/* ── TRANSACTIONS TAB ─────────────────────────────────── */}
        <TabsContent value="transactions" className="mt-4 space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search email, reference, article…"
                className="pl-9 w-72"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Access Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Access Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
            <Select value={psFilter} onValueChange={setPsFilter}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Paystack Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Paystack</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="abandoned">Abandoned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <TransactionTable
            rows={filtered}
            loading={loading}
            fetchError={fetchError}
            onView={setViewPayment}
            onRefund={setRefundTarget}
          />
        </TabsContent>

        {/* ── ACTIVE ACCESS TAB ────────────────────────────────── */}
        <TabsContent value="active" className="mt-4">
          <TransactionTable
            rows={payments.filter(p => p.status === "active")}
            loading={loading}
            fetchError={fetchError}
            onView={setViewPayment}
            onRefund={setRefundTarget}
          />
        </TabsContent>

        {/* ── PENDING TAB ──────────────────────────────────────── */}
        <TabsContent value="pending" className="mt-4">
          <TransactionTable
            rows={payments.filter(p => p.status === "pending")}
            loading={loading}
            fetchError={fetchError}
            onView={setViewPayment}
            onRefund={setRefundTarget}
          />
        </TabsContent>

        {/* ── ISSUES TAB (failed / abandoned / refunded) ───────── */}
        <TabsContent value="issues" className="mt-4">
          <TransactionTable
            rows={payments.filter(p =>
              p.paystackStatus === "failed" ||
              p.paystackStatus === "abandoned" ||
              p.status === "refunded"
            )}
            loading={loading}
            fetchError={fetchError}
            onView={setViewPayment}
            onRefund={setRefundTarget}
          />
        </TabsContent>
      </Tabs>

      {/* ── VIEW DIALOG ──────────────────────────────────────────── */}
      <Dialog open={!!viewPayment} onOpenChange={() => setViewPayment(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-mono text-base">{viewPayment?.reference}</DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              {viewPayment && <PaystackBadge status={viewPayment.paystackStatus} />}
              {viewPayment && <StatusBadge status={viewPayment.status} />}
            </DialogDescription>
          </DialogHeader>

          {viewPayment && (
            <div className="space-y-5 text-sm">
              {/* Buyer */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Buyer</p>
                <div className="grid grid-cols-2 gap-2">
                  <InfoRow label="Email" value={viewPayment.email} />
                  <InfoRow
                    label="User ID"
                    value={
                      typeof viewPayment.userId === "object"
                        ? viewPayment.userId?._id
                        : viewPayment.userId
                    }
                    mono
                  />
                </div>
              </div>

              {/* Article */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Article</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Title: </span>
                    <span className="font-medium">{viewPayment.articleTitle}</span>
                  </div>
                  <InfoRow label="Article ID" value={viewPayment.articleId} mono />
                </div>
              </div>

              {/* Payment */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Payment</p>
                <div className="grid grid-cols-2 gap-2">
                  <InfoRow label="Amount"   value={formatAmount(viewPayment.amount, viewPayment.currency)} />
                  <InfoRow label="Currency" value={viewPayment.currency} />
                  <InfoRow label="Reference" value={viewPayment.reference} mono />
                  <InfoRow label="Access Code" value={viewPayment.accessCode} mono />
                </div>
              </div>

              {/* Timestamps */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Timestamps</p>
                <div className="grid grid-cols-2 gap-2">
                  <InfoRow label="Created"        value={fmtFull(viewPayment.createdAt)} />
                  <InfoRow label="Verified At"    value={fmtFull(viewPayment.verifiedAt)} />
                  <InfoRow label="Access Granted" value={fmtFull(viewPayment.accessGrantedAt)} />
                  <InfoRow label="Last Updated"   value={fmtFull(viewPayment.updatedAt)} />
                </div>
              </div>

              {/* Raw Webhook (collapsible if present) */}
              {viewPayment.webhookData && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Webhook Data</p>
                  <pre className="bg-muted/40 rounded-lg p-3 text-xs overflow-auto max-h-40">
                    {JSON.stringify(viewPayment.webhookData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex-wrap gap-2 pt-2">
            {viewPayment?.status !== "refunded" && viewPayment?.paystackStatus === "success" && (
              <Button
                variant="outline"
                className="text-destructive border-destructive/40"
                disabled={actionLoading}
                onClick={() => { setRefundTarget(viewPayment); setViewPayment(null); }}
              >
                <RotateCcw className="h-4 w-4 mr-1" /> Mark Refunded
              </Button>
            )}
            <Button variant="outline" onClick={() => setViewPayment(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── REFUND CONFIRM ────────────────────────────────────────── */}
      <AlertDialog open={!!refundTarget} onOpenChange={() => setRefundTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark as Refunded?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark{" "}
              <span className="font-mono font-medium">{refundTarget?.reference}</span>{" "}
              ({refundTarget ? formatAmount(refundTarget.amount, refundTarget.currency) : ""}) as
              refunded for <strong>{refundTarget?.email}</strong>.
              <br /><br />
              <span className="text-warning font-medium">
                Remember to also process the actual refund via your Paystack dashboard.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={actionLoading}
              onClick={() => refundTarget && handleRefund(refundTarget)}
            >
              {actionLoading
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : "Confirm Refund"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── TRANSACTION TABLE (reused across tabs) ───────────────────────────────────

interface TableProps {
  rows: SchPayment[];
  loading: boolean;
  fetchError: string | null;
  onView: (p: SchPayment) => void;
  onRefund: (p: SchPayment) => void;
}

function TransactionTable({ rows, loading, fetchError, onView, onRefund }: TableProps) {
  return (
    <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Reference</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Article</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Paystack</TableHead>
            <TableHead>Access</TableHead>
            <TableHead>Date</TableHead>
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
          ) : rows.map(p => (
            <TableRow key={p._id}>
              <TableCell className="font-mono text-xs font-medium max-w-[120px] truncate" title={p.reference}>
                {p.reference}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate" title={p.email}>
                {p.email}
              </TableCell>
              <TableCell className="text-sm max-w-[180px] truncate" title={p.articleTitle}>
                {p.articleTitle}
              </TableCell>
              <TableCell className="font-medium text-sm">
                {formatAmount(p.amount, p.currency)}
              </TableCell>
              <TableCell>
                <PaystackBadge status={p.paystackStatus} />
              </TableCell>
              <TableCell>
                <StatusBadge status={p.status} />
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {fmt(p.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" className="text-accent"
                    onClick={() => onView(p)}>
                    <Eye className="h-3.5 w-3.5 mr-1" /> View
                  </Button>
                  {p.status !== "refunded" && p.paystackStatus === "success" && (
                    <Button
                      variant="ghost" size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onRefund(p)}
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1" /> Refund
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
