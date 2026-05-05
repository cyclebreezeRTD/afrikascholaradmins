import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  Building2,
  MessageSquare,
  CreditCard,
  Bot,
  Bell,
  Settings,
  Briefcase,
  Network,
  LogOut,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import logo from "@/assets/logo.png";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Overview", url: "/admin", icon: LayoutDashboard },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Journals", url: "/admin/journals", icon: BookOpen },
  { title: "Publishing", url: "/admin/publishing", icon: FileText },
  { title: "Institutions", url: "/admin/institutions", icon: Building2 },
  { title: "Community", url: "/admin/community", icon: MessageSquare },
  { title: "Advisory", url: "/admin/advisory", icon: Briefcase },
  { title: "Network", url: "/admin/network", icon: Network },
  { title: "Billing", url: "/admin/billing", icon: CreditCard },
  { title: "AI Usage", url: "/admin/ai-usage", icon: Bot },
  { title: "Notifications", url: "/admin/notifications", icon: Bell },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          {collapsed ? (
            <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
              <span className="text-sidebar-primary-foreground font-bold text-sm">AS</span>
            </div>
          ) : (
            <img src={logo} alt="Afrika Scholar" className="h-8 object-contain" />
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  item.url === "/admin"
                    ? location.pathname === "/admin"
                    : location.pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <NavLink
                        to={item.url}
                        end={item.url === "/admin"}
                        className="rounded-lg transition-colors"
                        activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

    <SidebarFooter className="p-4">
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip="Sign Out"
        onClick={() => {
          localStorage.removeItem("as_token");
          localStorage.removeItem("as_admin");
          window.location.href = "/login";
        }}
        className="text-red-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        {!collapsed && <span>Sign Out</span>}
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
  {!collapsed && (
    <div className="text-xs text-sidebar-muted mt-1">
      © 2026 Afrika Scholar
    </div>
  )}
</SidebarFooter>
    </Sidebar>
  );
}
