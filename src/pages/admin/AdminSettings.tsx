import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Settings, Brain, BookOpen, CreditCard, Shield, Users, MessageSquare, Plug, ChevronRight, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

const sections = [
  { id: "general", label: "General Settings", icon: Settings },
  { id: "ai", label: "AI Configuration", icon: Brain },
  { id: "publishing", label: "Publishing Configuration", icon: BookOpen },
  { id: "payments", label: "Payments & Billing", icon: CreditCard },
  { id: "permissions", label: "User Permissions", icon: Users },
  { id: "community", label: "Community Settings", icon: MessageSquare },
  { id: "security", label: "Security & Access", icon: Shield },
  { id: "api", label: "API & Integrations", icon: Plug },
];

interface AiTool {
  name: string;
  credits: number;
  enabled: boolean;
}

interface SubPlan {
  name: string;
  price: string;
  credits: string;
}

interface RolePermission {
  role: string;
  publishPaper: boolean;
  reviewManuscripts: boolean;
  accessAI: boolean;
  joinNetwork: boolean;
}

interface Integration {
  name: string;
  apiKey: string;
  webhookUrl: string;
  status: "connected" | "disconnected";
}

export default function AdminSettings() {
  const [activeSection, setActiveSection] = useState("general");
  const { toast } = useToast();

  // General
  const [platformName, setPlatformName] = useState("Afrika Scholar");
  const [platformDesc, setPlatformDesc] = useState("Pan-African Academic Publishing and Research Infrastructure");
  const [supportEmail, setSupportEmail] = useState("support@afrikascholar.org");
  const [platformUrl, setPlatformUrl] = useState("https://afrika-scholar.vercel.app");

  // AI
  const [aiProvider, setAiProvider] = useState("openai");
  const [aiTools, setAiTools] = useState<AiTool[]>([
    { name: "AI Paper Generator", credits: 5, enabled: true },
    { name: "Dataset Analysis", credits: 3, enabled: true },
    { name: "Slide Builder", credits: 2, enabled: true },
    { name: "Instrument Studio", credits: 4, enabled: false },
  ]);

  // Publishing
  const [reviewType, setReviewType] = useState("double-blind");
  const [submissionApproval, setSubmissionApproval] = useState("editorial");
  const [maxManuscriptSize, setMaxManuscriptSize] = useState("20");

  // Payments
  const [paymentGateway, setPaymentGateway] = useState("paystack");
  const [currency, setCurrency] = useState("NGN");
  const [plans, setPlans] = useState<SubPlan[]>([
    { name: "Publeesh Basic", price: "0", credits: "10" },
    { name: "Publeesh Pro", price: "12000", credits: "100" },
    { name: "Publeesh Institutional", price: "250000", credits: "Unlimited" },
  ]);
  const [editingPlan, setEditingPlan] = useState<number | null>(null);

  // Permissions
  const [permissions, setPermissions] = useState<RolePermission[]>([
    { role: "Researcher", publishPaper: true, reviewManuscripts: false, accessAI: true, joinNetwork: true },
    { role: "Reviewer", publishPaper: false, reviewManuscripts: true, accessAI: true, joinNetwork: true },
    { role: "Editor", publishPaper: true, reviewManuscripts: true, accessAI: true, joinNetwork: true },
    { role: "Institution Admin", publishPaper: false, reviewManuscripts: false, accessAI: true, joinNetwork: true },
  ]);

  // Community
  const [allowPublicPosts, setAllowPublicPosts] = useState(true);
  const [enableMessaging, setEnableMessaging] = useState(true);
  const [allowFileAttachments, setAllowFileAttachments] = useState(true);
  const [autoFlagAbusive, setAutoFlagAbusive] = useState(true);
  const [requireApprovalFlagged, setRequireApprovalFlagged] = useState(true);

  // Security
  const [twoFactor, setTwoFactor] = useState(false);
  const [adminLoginAlerts, setAdminLoginAlerts] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("30");

  // API
  const [integrations, setIntegrations] = useState<Integration[]>([
    { name: "Paystack Payment API", apiKey: "sk_live_xxxxxxxxxxxxxxxxxxxxx", webhookUrl: "https://afrika-scholar.vercel.app/api/paystack-webhook", status: "connected" },
    { name: "AI Provider API", apiKey: "sk-xxxxxxxxxxxxxxxxxxxxx", webhookUrl: "", status: "connected" },
    { name: "Email Notification Service", apiKey: "SG.xxxxxxxxxxxxxxxxxxxxx", webhookUrl: "https://afrika-scholar.vercel.app/api/email-webhook", status: "disconnected" },
  ]);
  const [showApiKeys, setShowApiKeys] = useState<Record<number, boolean>>({});

  const save = (section: string) => {
    toast({ title: "Settings Saved", description: `${section} settings have been updated successfully.` });
  };

  const toggleAiTool = (index: number) => {
    setAiTools(prev => prev.map((t, i) => i === index ? { ...t, enabled: !t.enabled } : t));
  };

  const updateAiCredits = (index: number, credits: number) => {
    setAiTools(prev => prev.map((t, i) => i === index ? { ...t, credits } : t));
  };

  const togglePermission = (roleIdx: number, key: keyof Omit<RolePermission, "role">) => {
    setPermissions(prev => prev.map((p, i) => i === roleIdx ? { ...p, [key]: !p[key] } : p));
  };

  const testIntegration = (index: number) => {
    toast({ title: "Integration Test", description: `Testing ${integrations[index].name}... Connection successful.` });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">Configure system preferences, integrations, and platform behavior.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <nav className="w-56 shrink-0 space-y-1 hidden md:block">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left",
                activeSection === s.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <s.icon className="h-4 w-4 shrink-0" />
              {s.label}
              {activeSection === s.id && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
            </button>
          ))}
        </nav>

        {/* Mobile select */}
        <div className="md:hidden w-full">
          <Select value={activeSection} onValueChange={setActiveSection}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {sections.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* General */}
          {activeSection === "general" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">General Settings</h2>
              <p className="text-sm text-muted-foreground">Configure basic platform information.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Platform Name</Label>
                  <Input value={platformName} onChange={e => setPlatformName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Primary Support Email</Label>
                  <Input type="email" value={supportEmail} onChange={e => setSupportEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Platform Description</Label>
                  <Textarea value={platformDesc} onChange={e => setPlatformDesc(e.target.value)} rows={2} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Platform URL</Label>
                  <Input value={platformUrl} onChange={e => setPlatformUrl(e.target.value)} />
                </div>
              </div>
              <Button variant="accent" onClick={() => save("General")}>Save Changes</Button>
            </section>
          )}

          {/* AI Configuration */}
          {activeSection === "ai" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">AI Configuration</h2>
              <p className="text-sm text-muted-foreground">Controls AI research tools used in Publeesh.</p>
              <div className="space-y-1.5">
                <Label>AI Provider</Label>
                <Select value={aiProvider} onValueChange={setAiProvider}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="anthropic">Anthropic</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">AI Credit Cost Per Tool</h3>
                {aiTools.map((tool, i) => (
                  <div key={tool.name} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3 flex-1">
                      <Switch checked={tool.enabled} onCheckedChange={() => toggleAiTool(i)} />
                      <span className="text-sm font-medium text-secondary-foreground">{tool.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={tool.credits}
                        onChange={e => updateAiCredits(i, parseInt(e.target.value) || 0)}
                        className="w-20 text-center"
                        min={0}
                      />
                      <span className="text-xs text-muted-foreground">credits</span>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="accent" onClick={() => save("AI Configuration")}>Update AI Settings</Button>
            </section>
          )}

          {/* Publishing Configuration */}
          {activeSection === "publishing" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">Publishing Configuration</h2>
              <p className="text-sm text-muted-foreground">Controls journal publishing policies.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Default Peer Review Type</Label>
                  <Select value={reviewType} onValueChange={setReviewType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single-blind">Single Blind</SelectItem>
                      <SelectItem value="double-blind">Double Blind</SelectItem>
                      <SelectItem value="open">Open Review</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Submission Approval</Label>
                  <Select value={submissionApproval} onValueChange={setSubmissionApproval}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Accept</SelectItem>
                      <SelectItem value="editorial">Editorial Screening Required</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Maximum Manuscript Size (MB)</Label>
                  <Input type="number" value={maxManuscriptSize} onChange={e => setMaxManuscriptSize(e.target.value)} min={1} max={100} />
                </div>
              </div>
              <Button variant="accent" onClick={() => save("Publishing Configuration")}>Save Publishing Settings</Button>
            </section>
          )}

          {/* Payments & Billing */}
          {activeSection === "payments" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">Payments & Billing Settings</h2>
              <p className="text-sm text-muted-foreground">Configure payment providers and billing rules.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Payment Gateway</Label>
                  <Select value={paymentGateway} onValueChange={setPaymentGateway}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paystack">Paystack</SelectItem>
                      <SelectItem value="stripe">Stripe</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Default Currency</Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NGN">₦ Nigerian Naira (NGN)</SelectItem>
                      <SelectItem value="USD">$ US Dollar (USD)</SelectItem>
                      <SelectItem value="GHS">₵ Ghana Cedi (GHS)</SelectItem>
                      <SelectItem value="ZAR">R South African Rand (ZAR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Subscription Plans</h3>
                  <Button variant="accent" size="sm" onClick={() => {
                    setPlans(prev => [...prev, { name: "New Plan", price: "0", credits: "0" }]);
                    setEditingPlan(plans.length);
                  }}>Create Plan</Button>
                </div>
                {plans.map((plan, i) => (
                  <div key={i} className="p-4 rounded-lg bg-secondary space-y-3">
                    {editingPlan === i ? (
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Plan Name</Label>
                          <Input value={plan.name} onChange={e => setPlans(prev => prev.map((p, j) => j === i ? { ...p, name: e.target.value } : p))} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Price (₦)</Label>
                          <Input value={plan.price} onChange={e => setPlans(prev => prev.map((p, j) => j === i ? { ...p, price: e.target.value } : p))} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Credits Included</Label>
                          <Input value={plan.credits} onChange={e => setPlans(prev => prev.map((p, j) => j === i ? { ...p, credits: e.target.value } : p))} />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-secondary-foreground">{plan.name}</p>
                          <p className="text-xs text-muted-foreground">₦{parseInt(plan.price).toLocaleString()}/mo · {plan.credits} credits</p>
                        </div>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditingPlan(editingPlan === i ? null : i)}>
                        {editingPlan === i ? "Done" : "Edit Plan"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="accent" onClick={() => save("Payments & Billing")}>Save Payment Settings</Button>
            </section>
          )}

          {/* User Permissions */}
          {activeSection === "permissions" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">User Permissions</h2>
              <p className="text-sm text-muted-foreground">Define what each user role is allowed to do.</p>
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium text-muted-foreground">Role</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Publish Paper</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Review Manuscripts</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Access AI Tools</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Join Network</th>
                    </tr>
                  </thead>
                  <tbody>
                    {permissions.map((p, i) => (
                      <tr key={p.role} className="border-b last:border-0">
                        <td className="p-3 font-medium text-foreground">{p.role}</td>
                        <td className="p-3 text-center"><Switch checked={p.publishPaper} onCheckedChange={() => togglePermission(i, "publishPaper")} /></td>
                        <td className="p-3 text-center"><Switch checked={p.reviewManuscripts} onCheckedChange={() => togglePermission(i, "reviewManuscripts")} /></td>
                        <td className="p-3 text-center"><Switch checked={p.accessAI} onCheckedChange={() => togglePermission(i, "accessAI")} /></td>
                        <td className="p-3 text-center"><Switch checked={p.joinNetwork} onCheckedChange={() => togglePermission(i, "joinNetwork")} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button variant="accent" onClick={() => save("User Permissions")}>Update Permissions</Button>
            </section>
          )}

          {/* Community Settings */}
          {activeSection === "community" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">Community Settings</h2>
              <p className="text-sm text-muted-foreground">Controls community interactions and moderation.</p>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Allow Public Posts</Label>
                    <p className="text-xs text-muted-foreground">Members can post publicly in the community</p>
                  </div>
                  <Switch checked={allowPublicPosts} onCheckedChange={setAllowPublicPosts} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Messaging</Label>
                    <p className="text-xs text-muted-foreground">Allow direct messaging between users</p>
                  </div>
                  <Switch checked={enableMessaging} onCheckedChange={setEnableMessaging} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Allow File Attachments</Label>
                    <p className="text-xs text-muted-foreground">Users can attach files to posts and messages</p>
                  </div>
                  <Switch checked={allowFileAttachments} onCheckedChange={setAllowFileAttachments} />
                </div>
              </div>
              <Separator />
              <h3 className="text-sm font-semibold text-foreground">Moderation Tools</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Auto-flag abusive language</Label>
                    <p className="text-xs text-muted-foreground">Automatically detect and flag abusive content</p>
                  </div>
                  <Switch checked={autoFlagAbusive} onCheckedChange={setAutoFlagAbusive} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Require approval for flagged posts</Label>
                    <p className="text-xs text-muted-foreground">Flagged posts need admin approval before publishing</p>
                  </div>
                  <Switch checked={requireApprovalFlagged} onCheckedChange={setRequireApprovalFlagged} />
                </div>
              </div>
              <Button variant="accent" onClick={() => save("Community Settings")}>Update Community Rules</Button>
            </section>
          )}

          {/* Security & Access */}
          {activeSection === "security" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">Security & Access</h2>
              <p className="text-sm text-muted-foreground">Security settings for the platform.</p>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-xs text-muted-foreground">Require 2FA for all admin accounts</p>
                  </div>
                  <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Admin Login Alerts</Label>
                    <p className="text-xs text-muted-foreground">Send email alerts for admin sign-ins</p>
                  </div>
                  <Switch checked={adminLoginAlerts} onCheckedChange={setAdminLoginAlerts} />
                </div>
                <Separator />
                <div className="space-y-1.5">
                  <Label>Session Timeout Duration (minutes)</Label>
                  <Input type="number" value={sessionTimeout} onChange={e => setSessionTimeout(e.target.value)} className="w-32" min={5} max={120} />
                  <p className="text-xs text-muted-foreground">Inactive sessions will expire after this duration</p>
                </div>
              </div>
              <Button variant="accent" onClick={() => save("Security & Access")}>Save Security Settings</Button>
            </section>
          )}

          {/* API & Integrations */}
          {activeSection === "api" && (
            <section className="rounded-xl bg-card border shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-card-foreground">API & Integrations</h2>
              <p className="text-sm text-muted-foreground">Manage external integrations and API connections.</p>
              <div className="space-y-4">
                {integrations.map((integ, i) => (
                  <div key={integ.name} className="p-4 rounded-lg border space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{integ.name}</p>
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1",
                          integ.status === "connected" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                        )}>
                          {integ.status === "connected" ? "Connected" : "Disconnected"}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">API Key</Label>
                        <div className="flex gap-2">
                          <Input
                            type={showApiKeys[i] ? "text" : "password"}
                            value={integ.apiKey}
                            onChange={e => setIntegrations(prev => prev.map((ig, j) => j === i ? { ...ig, apiKey: e.target.value } : ig))}
                            className="font-mono text-xs"
                          />
                          <Button variant="outline" size="icon" onClick={() => setShowApiKeys(prev => ({ ...prev, [i]: !prev[i] }))}>
                            {showApiKeys[i] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      {integ.webhookUrl && (
                        <div className="space-y-1">
                          <Label className="text-xs">Webhook URL</Label>
                          <Input
                            value={integ.webhookUrl}
                            onChange={e => setIntegrations(prev => prev.map((ig, j) => j === i ? { ...ig, webhookUrl: e.target.value } : ig))}
                            className="font-mono text-xs"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => testIntegration(i)}>Test Integration</Button>
                      <Button variant="accent" size="sm" onClick={() => { save(integ.name); }}>Update API Key</Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
