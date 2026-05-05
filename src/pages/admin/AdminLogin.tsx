import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Lock, Mail } from "lucide-react";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_NODE_API_URL}/api/sch-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!data.success) {
        toast({ title: "Login failed", description: data.message, variant: "destructive" });
        return;
      }

      // Check admin
      if (!data.user?.isAdmin && data.user?.role !== "admin") {
        toast({ title: "Access denied", description: "You are not an admin.", variant: "destructive" });
        return;
      }

      localStorage.setItem("as_token", data.token);
      localStorage.setItem("as_admin", JSON.stringify(data.user));
      navigate("/admin");

    } catch (err) {
      toast({ title: "Error", description: "Something went wrong.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb" }}>
      <Card style={{ width: "100%", maxWidth: 420, margin: "0 1rem" }}>
        <CardHeader className="text-center pb-2">
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1e3a5f", fontFamily: "Georgia, serif", marginBottom: "0.25rem" }}>
            Afrika<span style={{ color: "#ea580c" }}>Scholar</span>
          </div>
          <CardTitle className="text-lg">Admin Portal</CardTitle>
          <p className="text-sm text-muted-foreground">Sign in to access the admin dashboard</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="admin@afrikascholar.com"
                  className="pl-9" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••"
                  className="pl-9" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
            </div>
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}