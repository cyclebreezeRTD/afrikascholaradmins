import { useState } from "react";
import { AlertTriangle, CheckCircle, Info, Clock, X, CheckCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Notification {
  id: number;
  type: string;
  icon: typeof AlertTriangle;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

const initialNotifications: Notification[] = [
  { id: 1, type: "warning", icon: AlertTriangle, title: "System Maintenance Scheduled", description: "Platform maintenance scheduled for March 28, 2026 from 2:00 AM - 6:00 AM WAT.", time: "2 hours ago", read: false },
  { id: 2, type: "success", icon: CheckCircle, title: "Feature Release: Enhanced AI Paper Writer", description: "Version 2.4 of Publeesh AI Paper Writer is now live with improved citation handling.", time: "1 day ago", read: false },
  { id: 3, type: "info", icon: Info, title: "New Institutional Partnership", description: "University of Lagos has joined as a research collaboration partner.", time: "2 days ago", read: true },
  { id: 4, type: "warning", icon: Clock, title: "High Server Load Detected", description: "Server load reached 85% during peak hours. Consider scaling infrastructure.", time: "3 days ago", read: false },
  { id: 5, type: "success", icon: CheckCircle, title: "Payment Gateway Updated", description: "Paystack integration updated to v3.2 with improved transaction handling.", time: "5 days ago", read: true },
];

const typeStyles: Record<string, string> = {
  warning: "bg-warning/10 text-warning",
  success: "bg-success/10 text-success",
  info: "bg-info/10 text-info",
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [readFilter, setReadFilter] = useState<string>("all");
  const { toast } = useToast();

  const markRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const dismiss = (id: number) => {
    const n = notifications.find(n => n.id === id);
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast({ title: "Alert Dismissed", description: `"${n?.title}" has been dismissed.` });
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast({ title: "All Read", description: "All notifications marked as read." });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Alerts</h1>
          <p className="text-muted-foreground mt-1">Server status, feature releases, and platform maintenance.</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="warning">Warnings</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="info">Info</SelectItem>
            </SelectContent>
          </Select>
          <Select value={readFilter} onValueChange={setReadFilter}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Read" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="unread">Unread</SelectItem>
              <SelectItem value="read">Read</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="accent" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4 mr-1" /> Mark All Read
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {notifications.filter(n => {
          const matchesType = typeFilter === "all" || n.type === typeFilter;
          const matchesRead = readFilter === "all" || (readFilter === "read" ? n.read : !n.read);
          return matchesType && matchesRead;
        }).map((n, i) => (
          <div
            key={n.id}
            className={`rounded-xl bg-card border shadow-sm p-5 flex items-start gap-4 animate-fade-in transition-opacity ${n.read ? "opacity-60" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${typeStyles[n.type]}`}>
              <n.icon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-card-foreground">{n.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{n.description}</p>
              <p className="text-xs text-muted-foreground mt-2">{n.time}</p>
            </div>
            <div className="flex gap-1 shrink-0">
              {!n.read && (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => markRead(n.id)} title="Mark as read">
                  <CheckCheck className="h-4 w-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => dismiss(n.id)} title="Dismiss">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        {notifications.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">No notifications.</div>
        )}
      </div>
    </div>
  );
}
