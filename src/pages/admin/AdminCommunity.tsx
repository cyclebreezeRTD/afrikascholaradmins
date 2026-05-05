import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { MetricCard } from "@/components/MetricCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MessageSquare, Users, MessageCircle, Flag, Eye, Trash2, AlertTriangle, Megaphone, Send, Heart, Share2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface Comment {
  id: string;
  user: string;
  content: string;
  postTitle: string;
  date: string;
}

interface Post {
  id: string;
  author: string;
  title: string;
  topic: string;
  likes: number;
  comments: number;
  shares: number;
  date: string;
  content: string;
  postComments: Comment[];
}

interface Report {
  id: string;
  reportedUser: string;
  reportType: string;
  reportedContent: string;
  date: string;
  status: "pending" | "review" | "cleared";
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: string;
  date: string;
}

const initialPosts: Post[] = [
  {
    id: "P-001", author: "Dr. Kofi Mensah", title: "AI Applications in Public Health Research", topic: "Health Policy",
    likes: 32, comments: 8, shares: 5, date: "Mar 20, 2026",
    content: "Exploring how artificial intelligence can revolutionize public health surveillance and disease modeling across the African continent. Recent advances in machine learning provide unprecedented opportunities for early detection of outbreaks and optimization of resource allocation in healthcare systems.",
    postComments: [
      { id: "C-001", user: "Dr. Amina Bello", content: "Excellent insights on AI-driven epidemiological modeling. The application to malaria surveillance is particularly promising.", postTitle: "AI Applications in Public Health Research", date: "Mar 20, 2026" },
      { id: "C-002", user: "Prof. Chidi Okonkwo", content: "Have you considered the ethical implications of AI in healthcare decision-making for vulnerable populations?", postTitle: "AI Applications in Public Health Research", date: "Mar 21, 2026" },
    ],
  },
  {
    id: "P-002", author: "Dr. Fatima Bello", title: "Open Access Publishing in Africa", topic: "Publishing",
    likes: 45, comments: 12, shares: 8, date: "Mar 19, 2026",
    content: "A critical examination of the challenges and opportunities facing open access publishing models in African academia. How can we build sustainable infrastructure for knowledge dissemination while ensuring equitable access for researchers across the continent?",
    postComments: [
      { id: "C-003", user: "Dr. Kwame Asante", content: "The cost barriers for African institutions are real. We need more collaborative funding models.", postTitle: "Open Access Publishing in Africa", date: "Mar 19, 2026" },
    ],
  },
  {
    id: "P-003", author: "Prof. Chidi Okonkwo", title: "Climate Policy Innovations in East Africa", topic: "Environmental Policy",
    likes: 28, comments: 6, shares: 3, date: "Mar 18, 2026",
    content: "Analyzing recent policy innovations addressing climate adaptation in East African nations. This post examines successful case studies from Kenya, Tanzania, and Uganda in integrating indigenous knowledge with modern climate science for resilient agricultural practices.",
    postComments: [
      { id: "C-004", user: "Dr. Ahmed Musa", content: "Interesting findings on climate adaptation. The integration of traditional knowledge is key.", postTitle: "Climate Policy Innovations in East Africa", date: "Mar 21, 2026" },
    ],
  },
  {
    id: "P-004", author: "Dr. Kwame Asante", title: "Peer Review Best Practices for African Journals", topic: "Academic Standards",
    likes: 19, comments: 4, shares: 2, date: "Mar 17, 2026",
    content: "Sharing insights on improving the peer review process across African academic journals. Transparency, structured feedback, and reviewer training are essential pillars for maintaining research quality while supporting emerging scholars.",
    postComments: [],
  },
  {
    id: "P-005", author: "Dr. Amina Bello", title: "Women in STEM Research Across Africa", topic: "Gender Equity",
    likes: 56, comments: 15, shares: 12, date: "Mar 16, 2026",
    content: "Highlighting the contributions of women researchers in STEM fields across Africa and discussing strategies to address persistent gender gaps in research funding, leadership positions, and publication opportunities.",
    postComments: [
      { id: "C-005", user: "Dr. Fatima Bello", content: "Thank you for raising this important issue. Mentorship programs have been transformative at our institution.", postTitle: "Women in STEM Research Across Africa", date: "Mar 17, 2026" },
      { id: "C-006", user: "Prof. Grace Obi", content: "The data on funding disparities is striking. We need systemic change.", postTitle: "Women in STEM Research Across Africa", date: "Mar 17, 2026" },
    ],
  },
  {
    id: "P-006", author: "Dr. Samuel Adeyemi", title: "Blockchain for Research Data Integrity", topic: "Technology",
    likes: 14, comments: 3, shares: 1, date: "Mar 15, 2026",
    content: "Exploring how blockchain technology can ensure the integrity and traceability of research data in African academic institutions. A decentralized approach could help address concerns about data manipulation and reproducibility.",
    postComments: [],
  },
];

const initialComments: Comment[] = [
  { id: "C-001", user: "Dr. Amina Bello", content: "Excellent insights on AI-driven epidemiological modeling.", postTitle: "AI Applications in Public Health Research", date: "Mar 20, 2026" },
  { id: "C-002", user: "Prof. Chidi Okonkwo", content: "Have you considered the ethical implications of AI in healthcare?", postTitle: "AI Applications in Public Health Research", date: "Mar 21, 2026" },
  { id: "C-003", user: "Dr. Kwame Asante", content: "The cost barriers for African institutions are real.", postTitle: "Open Access Publishing in Africa", date: "Mar 19, 2026" },
  { id: "C-004", user: "Dr. Ahmed Musa", content: "Interesting findings on climate adaptation.", postTitle: "Climate Policy Innovations in East Africa", date: "Mar 21, 2026" },
  { id: "C-005", user: "Dr. Fatima Bello", content: "Mentorship programs have been transformative at our institution.", postTitle: "Women in STEM Research Across Africa", date: "Mar 17, 2026" },
  { id: "C-006", user: "Prof. Grace Obi", content: "The data on funding disparities is striking.", postTitle: "Women in STEM Research Across Africa", date: "Mar 17, 2026" },
  { id: "C-007", user: "Dr. Ibrahim Yusuf", content: "This research methodology needs serious reconsideration.", postTitle: "Blockchain for Research Data Integrity", date: "Mar 16, 2026" },
];

const initialReports: Report[] = [
  { id: "R-001", reportedUser: "Dr. Ibrahim Yusuf", reportType: "Inappropriate community message", reportedContent: "Offensive language in comment thread on Climate Policy post", date: "Mar 21, 2026", status: "pending" },
  { id: "R-002", reportedUser: "Dr. Ahmed Musa", reportType: "Spam content", reportedContent: "Repeated promotional links in multiple discussion threads", date: "Mar 20, 2026", status: "review" },
  { id: "R-003", reportedUser: "Anonymous User", reportType: "Misinformation", reportedContent: "Sharing unverified health claims in Public Health discussion", date: "Mar 19, 2026", status: "pending" },
];

const initialAnnouncements: Announcement[] = [
  { id: "A-001", title: "New Research Funding Opportunities", message: "Several new grant opportunities are available for African researchers in STEM fields.", audience: "All Researchers", date: "Mar 18, 2026" },
  { id: "A-002", title: "Platform Feature Update: Collaboration Tools", message: "We've launched new collaboration tools to help researchers connect and work together.", audience: "All Researchers", date: "Mar 15, 2026" },
];

export default function AdminCommunity() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("posts");

  // Dialogs
  const [viewPost, setViewPost] = useState<Post | null>(null);
  const [removePost, setRemovePost] = useState<Post | null>(null);
  const [warnUser, setWarnUser] = useState<string | null>(null);
  const [removeComment, setRemoveComment] = useState<Comment | null>(null);
  const [reviewReport, setReviewReport] = useState<Report | null>(null);
  const [suspendUser, setSuspendUser] = useState<string | null>(null);
  const [showAnnounceForm, setShowAnnounceForm] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceMessage, setAnnounceMessage] = useState("");
  const [announceAudience, setAnnounceAudience] = useState("all");

  const { toast } = useToast();

  const topics = [...new Set(posts.map(p => p.topic))];

  const filteredPosts = posts.filter(p => {
    const matchesSearch = p.author.toLowerCase().includes(search.toLowerCase()) || p.title.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = topicFilter === "all" || p.topic === topicFilter;
    return matchesSearch && matchesTopic;
  });

  const handleRemovePost = (post: Post) => {
    setPosts(prev => prev.filter(p => p.id !== post.id));
    setComments(prev => prev.filter(c => c.postTitle !== post.title));
    setRemovePost(null);
    toast({ title: "Post Removed", description: `"${post.title}" has been removed.` });
  };

  const handleRemoveComment = (comment: Comment) => {
    setComments(prev => prev.filter(c => c.id !== comment.id));
    setPosts(prev => prev.map(p => ({
      ...p,
      postComments: p.postComments.filter(c => c.id !== comment.id),
      comments: p.title === comment.postTitle ? p.comments - 1 : p.comments,
    })));
    setRemoveComment(null);
    toast({ title: "Comment Removed", description: `Comment by ${comment.user} has been removed.` });
  };

  const handleWarnUser = (user: string) => {
    setWarnUser(null);
    toast({ title: "Warning Sent", description: `A warning has been sent to ${user}.` });
  };

  const handleSuspendUser = (user: string) => {
    setSuspendUser(null);
    toast({ title: "User Suspended", description: `${user} has been suspended from the community.` });
  };

  const handleDismissReport = (report: Report) => {
    setReports(prev => prev.map(r => r.id === report.id ? { ...r, status: "cleared" as const } : r));
    setReviewReport(null);
    toast({ title: "Report Dismissed", description: "The report has been dismissed." });
  };

  const handlePublishAnnouncement = () => {
    if (!announceTitle.trim() || !announceMessage.trim()) return;
    const audienceLabel = announceAudience === "all" ? "All Researchers" : announceAudience === "network" ? "Network Members" : "Institutions";
    const newAnnouncement: Announcement = {
      id: `A-${Date.now()}`,
      title: announceTitle.trim(),
      message: announceMessage.trim(),
      audience: audienceLabel,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
    setAnnouncements(prev => [newAnnouncement, ...prev]);
    setShowAnnounceForm(false);
    setAnnounceTitle("");
    setAnnounceMessage("");
    setAnnounceAudience("all");
    toast({ title: "Announcement Published", description: `"${newAnnouncement.title}" has been broadcast to ${audienceLabel}.` });
  };

  return (
    // <div className="space-y-6">
    //   {/* Header */}
    //   <div>
    //     <h1 className="text-2xl font-bold text-foreground">Community Management</h1>
    //     <p className="text-muted-foreground mt-1">Monitor discussions and maintain quality within the research community.</p>
    //   </div>

    //   {/* Metrics */}
    //   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    //     <MetricCard title="Total Community Posts" value="8,240" icon={MessageSquare} trend="posts" />
    //     <MetricCard title="Active Members" value="3,400" icon={Users} trend="members" />
    //     <MetricCard title="Comments Posted" value="21,200" icon={MessageCircle} trend="comments" />
    //     <MetricCard title="Reports Submitted" value={`${reports.filter(r => r.status === "pending").length + reports.filter(r => r.status === "review").length}`} icon={Flag} trend="open reports" />
    //   </div>

    //   {/* Main Tabs */}
    //   <Tabs value={activeTab} onValueChange={setActiveTab}>
    //     <TabsList>
    //       <TabsTrigger value="posts">Community Posts</TabsTrigger>
    //       <TabsTrigger value="comments">Comments</TabsTrigger>
    //       <TabsTrigger value="reports">User Reports</TabsTrigger>
    //       <TabsTrigger value="announcements">Announcements</TabsTrigger>
    //     </TabsList>

    //     {/* Posts Tab */}
    //     <TabsContent value="posts" className="space-y-4 mt-4">
    //       <div className="flex items-center gap-3 flex-wrap">
    //         <div className="relative">
    //           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
    //           <Input placeholder="Search posts..." className="pl-9 w-64" value={search} onChange={e => setSearch(e.target.value)} />
    //         </div>
    //         <Select value={topicFilter} onValueChange={setTopicFilter}>
    //           <SelectTrigger className="w-44"><SelectValue placeholder="Topic" /></SelectTrigger>
    //           <SelectContent>
    //             <SelectItem value="all">All Topics</SelectItem>
    //             {topics.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
    //           </SelectContent>
    //         </Select>
    //       </div>

    //       <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
    //         <Table>
    //           <TableHeader>
    //             <TableRow>
    //               <TableHead>Author</TableHead>
    //               <TableHead>Post Title</TableHead>
    //               <TableHead>Topic</TableHead>
    //               <TableHead>Likes</TableHead>
    //               <TableHead>Comments</TableHead>
    //               <TableHead>Date</TableHead>
    //               <TableHead className="text-right">Actions</TableHead>
    //             </TableRow>
    //           </TableHeader>
    //           <TableBody>
    //             {filteredPosts.map(p => (
    //               <TableRow key={p.id}>
    //                 <TableCell className="font-medium">{p.author}</TableCell>
    //                 <TableCell className="max-w-[220px] truncate">{p.title}</TableCell>
    //                 <TableCell className="text-muted-foreground">{p.topic}</TableCell>
    //                 <TableCell>{p.likes}</TableCell>
    //                 <TableCell>{p.comments}</TableCell>
    //                 <TableCell className="text-muted-foreground">{p.date}</TableCell>
    //                 <TableCell className="text-right">
    //                   <div className="flex justify-end gap-1">
    //                     <Button variant="ghost-accent" size="sm" onClick={() => setViewPost(p)}>
    //                       <Eye className="h-3.5 w-3.5 mr-1" /> View
    //                     </Button>
    //                     <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setRemovePost(p)}>
    //                       <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
    //                     </Button>
    //                     <Button variant="ghost-accent" size="sm" onClick={() => setWarnUser(p.author)}>
    //                       <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Warn
    //                     </Button>
    //                   </div>
    //                 </TableCell>
    //               </TableRow>
    //             ))}
    //             {filteredPosts.length === 0 && (
    //               <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No posts found.</TableCell></TableRow>
    //             )}
    //           </TableBody>
    //         </Table>
    //       </div>
    //     </TabsContent>

    //     {/* Comments Tab */}
    //     <TabsContent value="comments" className="space-y-4 mt-4">
    //       <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
    //         <Table>
    //           <TableHeader>
    //             <TableRow>
    //               <TableHead>User</TableHead>
    //               <TableHead>Comment Content</TableHead>
    //               <TableHead>Post Title</TableHead>
    //               <TableHead>Date</TableHead>
    //               <TableHead className="text-right">Actions</TableHead>
    //             </TableRow>
    //           </TableHeader>
    //           <TableBody>
    //             {comments.map(c => (
    //               <TableRow key={c.id}>
    //                 <TableCell className="font-medium">{c.user}</TableCell>
    //                 <TableCell className="max-w-[300px] truncate text-muted-foreground">{c.content}</TableCell>
    //                 <TableCell className="max-w-[200px] truncate">{c.postTitle}</TableCell>
    //                 <TableCell className="text-muted-foreground">{c.date}</TableCell>
    //                 <TableCell className="text-right">
    //                   <div className="flex justify-end gap-1">
    //                     <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setRemoveComment(c)}>
    //                       <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
    //                     </Button>
    //                     <Button variant="ghost-accent" size="sm" onClick={() => setWarnUser(c.user)}>
    //                       <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Warn
    //                     </Button>
    //                   </div>
    //                 </TableCell>
    //               </TableRow>
    //             ))}
    //           </TableBody>
    //         </Table>
    //       </div>
    //     </TabsContent>

    //     {/* Reports Tab */}
    //     <TabsContent value="reports" className="space-y-4 mt-4">
    //       <div className="rounded-xl bg-card border shadow-sm overflow-hidden">
    //         <Table>
    //           <TableHeader>
    //             <TableRow>
    //               <TableHead>Reported User</TableHead>
    //               <TableHead>Report Type</TableHead>
    //               <TableHead>Reported Content</TableHead>
    //               <TableHead>Date</TableHead>
    //               <TableHead>Status</TableHead>
    //               <TableHead className="text-right">Actions</TableHead>
    //             </TableRow>
    //           </TableHeader>
    //           <TableBody>
    //             {reports.map(r => (
    //               <TableRow key={r.id}>
    //                 <TableCell className="font-medium">{r.reportedUser}</TableCell>
    //                 <TableCell className="text-muted-foreground">{r.reportType}</TableCell>
    //                 <TableCell className="max-w-[250px] truncate text-muted-foreground">{r.reportedContent}</TableCell>
    //                 <TableCell className="text-muted-foreground">{r.date}</TableCell>
    //                 <TableCell><StatusBadge status={r.status} /></TableCell>
    //                 <TableCell className="text-right">
    //                   <div className="flex justify-end gap-1">
    //                     <Button variant="ghost-accent" size="sm" onClick={() => setReviewReport(r)}>
    //                       <Eye className="h-3.5 w-3.5 mr-1" /> Review
    //                     </Button>
    //                     <Button variant="ghost-accent" size="sm" onClick={() => handleDismissReport(r)}>
    //                       Dismiss
    //                     </Button>
    //                     <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setSuspendUser(r.reportedUser)}>
    //                       Suspend
    //                     </Button>
    //                   </div>
    //                 </TableCell>
    //               </TableRow>
    //             ))}
    //             {reports.length === 0 && (
    //               <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No reports.</TableCell></TableRow>
    //             )}
    //           </TableBody>
    //         </Table>
    //       </div>
    //     </TabsContent>

    //     {/* Announcements Tab */}
    //     <TabsContent value="announcements" className="space-y-4 mt-4">
    //       <div className="flex justify-end">
    //         <Button variant="accent" onClick={() => setShowAnnounceForm(true)}>
    //           <Megaphone className="h-4 w-4 mr-1" /> Create Announcement
    //         </Button>
    //       </div>

    //       <div className="space-y-3">
    //         {announcements.map(a => (
    //           <div key={a.id} className="rounded-xl bg-card border shadow-sm p-5 space-y-2">
    //             <div className="flex items-start justify-between">
    //               <div>
    //                 <h3 className="font-semibold text-foreground">{a.title}</h3>
    //                 <p className="text-sm text-muted-foreground mt-1">{a.message}</p>
    //               </div>
    //               <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{a.date}</span>
    //             </div>
    //             <div className="flex items-center gap-2">
    //               <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{a.audience}</span>
    //             </div>
    //           </div>
    //         ))}
    //         {announcements.length === 0 && (
    //           <p className="text-center py-8 text-muted-foreground">No announcements yet.</p>
    //         )}
    //       </div>
    //     </TabsContent>
    //   </Tabs>

    //   {/* View Post Dialog */}
    //   <Dialog open={!!viewPost} onOpenChange={() => setViewPost(null)}>
    //     <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
    //       <DialogHeader>
    //         <DialogTitle>{viewPost?.title}</DialogTitle>
    //         <DialogDescription>By {viewPost?.author} · {viewPost?.topic} · {viewPost?.date}</DialogDescription>
    //       </DialogHeader>
    //       <div className="py-3 text-sm text-card-foreground leading-relaxed">{viewPost?.content}</div>
    //       <div className="flex items-center gap-4 text-sm text-muted-foreground border-t pt-3">
    //         <span className="flex items-center gap-1"><Heart className="h-4 w-4" /> {viewPost?.likes} Likes</span>
    //         <span className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /> {viewPost?.comments} Comments</span>
    //         <span className="flex items-center gap-1"><Share2 className="h-4 w-4" /> {viewPost?.shares} Shares</span>
    //       </div>
    //       {viewPost && viewPost.postComments.length > 0 && (
    //         <div className="space-y-3 border-t pt-3">
    //           <h4 className="text-sm font-semibold text-foreground">Comments</h4>
    //           {viewPost.postComments.map(c => (
    //             <div key={c.id} className="rounded-lg border p-3 text-sm space-y-1">
    //               <div className="flex items-center justify-between">
    //                 <span className="font-medium text-foreground">{c.user}</span>
    //                 <span className="text-xs text-muted-foreground">{c.date}</span>
    //               </div>
    //               <p className="text-muted-foreground">{c.content}</p>
    //             </div>
    //           ))}
    //         </div>
    //       )}
    //     </DialogContent>
    //   </Dialog>

    //   {/* Remove Post Confirmation */}
    //   <AlertDialog open={!!removePost} onOpenChange={() => setRemovePost(null)}>
    //     <AlertDialogContent>
    //       <AlertDialogHeader>
    //         <AlertDialogTitle>Remove this post?</AlertDialogTitle>
    //         <AlertDialogDescription>"{removePost?.title}" by {removePost?.author} will be permanently removed along with its comments.</AlertDialogDescription>
    //       </AlertDialogHeader>
    //       <AlertDialogFooter>
    //         <AlertDialogCancel>Cancel</AlertDialogCancel>
    //         <AlertDialogAction onClick={() => removePost && handleRemovePost(removePost)}>Remove</AlertDialogAction>
    //       </AlertDialogFooter>
    //     </AlertDialogContent>
    //   </AlertDialog>

    //   {/* Remove Comment Confirmation */}
    //   <AlertDialog open={!!removeComment} onOpenChange={() => setRemoveComment(null)}>
    //     <AlertDialogContent>
    //       <AlertDialogHeader>
    //         <AlertDialogTitle>Remove this comment?</AlertDialogTitle>
    //         <AlertDialogDescription>Comment by {removeComment?.user}: "{removeComment?.content}" will be permanently removed.</AlertDialogDescription>
    //       </AlertDialogHeader>
    //       <AlertDialogFooter>
    //         <AlertDialogCancel>Cancel</AlertDialogCancel>
    //         <AlertDialogAction onClick={() => removeComment && handleRemoveComment(removeComment)}>Remove</AlertDialogAction>
    //       </AlertDialogFooter>
    //     </AlertDialogContent>
    //   </AlertDialog>

    //   {/* Warn User Confirmation */}
    //   <AlertDialog open={!!warnUser} onOpenChange={() => setWarnUser(null)}>
    //     <AlertDialogContent>
    //       <AlertDialogHeader>
    //         <AlertDialogTitle>Warn {warnUser}?</AlertDialogTitle>
    //         <AlertDialogDescription>A warning notification will be sent to {warnUser} regarding their community activity.</AlertDialogDescription>
    //       </AlertDialogHeader>
    //       <AlertDialogFooter>
    //         <AlertDialogCancel>Cancel</AlertDialogCancel>
    //         <AlertDialogAction onClick={() => warnUser && handleWarnUser(warnUser)}>Send Warning</AlertDialogAction>
    //       </AlertDialogFooter>
    //     </AlertDialogContent>
    //   </AlertDialog>

    //   {/* Suspend User Confirmation */}
    //   <AlertDialog open={!!suspendUser} onOpenChange={() => setSuspendUser(null)}>
    //     <AlertDialogContent>
    //       <AlertDialogHeader>
    //         <AlertDialogTitle>Suspend {suspendUser}?</AlertDialogTitle>
    //         <AlertDialogDescription>{suspendUser} will be suspended from the community. They will not be able to post or comment until reinstated.</AlertDialogDescription>
    //       </AlertDialogHeader>
    //       <AlertDialogFooter>
    //         <AlertDialogCancel>Cancel</AlertDialogCancel>
    //         <AlertDialogAction onClick={() => suspendUser && handleSuspendUser(suspendUser)}>Suspend User</AlertDialogAction>
    //       </AlertDialogFooter>
    //     </AlertDialogContent>
    //   </AlertDialog>

    //   {/* Review Report Dialog */}
    //   <Dialog open={!!reviewReport} onOpenChange={() => setReviewReport(null)}>
    //     <DialogContent>
    //       <DialogHeader>
    //         <DialogTitle>Review Report</DialogTitle>
    //         <DialogDescription>Report against {reviewReport?.reportedUser}</DialogDescription>
    //       </DialogHeader>
    //       <div className="grid grid-cols-2 gap-4 text-sm py-4">
    //         <div><span className="text-muted-foreground">Reported User:</span> <span className="font-medium">{reviewReport?.reportedUser}</span></div>
    //         <div><span className="text-muted-foreground">Report Type:</span> <span className="font-medium">{reviewReport?.reportType}</span></div>
    //         <div className="col-span-2"><span className="text-muted-foreground">Content:</span> <span className="font-medium">{reviewReport?.reportedContent}</span></div>
    //         <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{reviewReport?.date}</span></div>
    //         <div><span className="text-muted-foreground">Status:</span> {reviewReport && <StatusBadge status={reviewReport.status} />}</div>
    //       </div>
    //       <DialogFooter>
    //         <Button variant="outline" onClick={() => reviewReport && handleDismissReport(reviewReport)}>Dismiss Report</Button>
    //         <Button variant="destructive" onClick={() => { if (reviewReport) { setSuspendUser(reviewReport.reportedUser); setReviewReport(null); } }}>Suspend User</Button>
    //       </DialogFooter>
    //     </DialogContent>
    //   </Dialog>

    //   {/* Create Announcement Dialog */}
    //   <Dialog open={showAnnounceForm} onOpenChange={setShowAnnounceForm}>
    //     <DialogContent>
    //       <DialogHeader>
    //         <DialogTitle>Create Announcement</DialogTitle>
    //         <DialogDescription>Broadcast an update to community members.</DialogDescription>
    //       </DialogHeader>
    //       <div className="space-y-4 py-2">
    //         <div className="space-y-2">
    //           <Label>Title</Label>
    //           <Input
    //             placeholder="Announcement title..."
    //             value={announceTitle}
    //             onChange={e => setAnnounceTitle(e.target.value)}
    //             maxLength={100}
    //           />
    //         </div>
    //         <div className="space-y-2">
    //           <Label>Message</Label>
    //           <Textarea
    //             placeholder="Write your announcement..."
    //             value={announceMessage}
    //             onChange={e => setAnnounceMessage(e.target.value)}
    //             rows={4}
    //             maxLength={1000}
    //           />
    //         </div>
    //         <div className="space-y-2">
    //           <Label>Target Audience</Label>
    //           <Select value={announceAudience} onValueChange={setAnnounceAudience}>
    //             <SelectTrigger><SelectValue /></SelectTrigger>
    //             <SelectContent>
    //               <SelectItem value="all">All Researchers</SelectItem>
    //               <SelectItem value="network">Network Members</SelectItem>
    //               <SelectItem value="institutions">Institutions</SelectItem>
    //             </SelectContent>
    //           </Select>
    //         </div>
    //       </div>
    //       <DialogFooter>
    //         <Button variant="outline" onClick={() => { setShowAnnounceForm(false); setAnnounceTitle(""); setAnnounceMessage(""); }}>Cancel</Button>
    //         <Button variant="accent" onClick={handlePublishAnnouncement} disabled={!announceTitle.trim() || !announceMessage.trim()}>
    //           <Send className="h-3.5 w-3.5 mr-1" /> Publish Announcement
    //         </Button>
    //       </DialogFooter>
    //     </DialogContent>
    //   </Dialog>
    // </div>
    <div>
      <h2>Coming Soon</h2>
    </div>
  );
}
