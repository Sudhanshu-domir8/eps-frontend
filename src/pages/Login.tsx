import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Eye, EyeOff, LogIn } from "lucide-react";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { setAuthFromLogin } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);

    try {
      const res = await API.post("/api/auth/login", { email, password });

      // 🔥 FIX 1: correct data extraction
      const data = res.data?.data || res.data || {};

      // 🔥 FIX 2: token extraction
      const token =
        data.token || data.accessToken || data.access_token || null;

      // 🔥 FIX 3: user extraction
      const user = data.user || { email };

      // 🔥 FIX 4: permissions extraction
      const permissions = data.permissions || [];

      // 🔥 FIX 5: role extraction
      const role = user?.role || data.role || null;

      // ❌ if token missing
      if (!token) throw new Error("Invalid login response: missing token");

      // 🔥 SAVE IN LOCAL STORAGE
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("permissions", JSON.stringify(permissions));
      if (role) localStorage.setItem("role", role);

      console.log("✅ Login Success");
      console.log("Token:", token);
      console.log("Permissions:", permissions);

      // 🔥 UPDATE CONTEXT
      setAuthFromLogin({ token, user, role, permissions });

      toast.success("Logged in successfully");

      // 🔥 FIX 6: CORRECT PERMISSION BASED REDIRECT
      if (permissions.includes("DASHBOARD_READ")) {
        navigate("/hr", { replace: true });
      } else if (permissions.includes("EMP_READ")) {
        navigate("/hr/employees", { replace: true });
      } else if (permissions.includes("ORG_READ")) {
        navigate("/organizations", { replace: true });
      } else if (permissions.includes("INVOICE_READ")) {
        navigate("/invoices", { replace: true });
      } else {
        navigate("/unauthorized", { replace: true });
      }

    } catch (err: any) {
      console.error("❌ Login error:", err);

      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Login failed";

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <span className="text-lg font-bold text-primary-foreground">
              E
            </span>
          </div>

          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            Welcome to EPS
          </CardTitle>

          <CardDescription>
            Enter your credentials to access the dashboard
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">

            {/* EMAIL */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@eps.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

          </CardContent>

          <CardFooter className="flex-col gap-3">
            <Button type="submit" className="w-full gap-2" disabled={loading}>
              <LogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="text-xs text-primary hover:underline"
            >
              Forgot Password?
            </button>

            <p className="text-xs text-muted-foreground">
              Don't have an account?{" "}
              <span className="cursor-pointer text-primary hover:underline">
                Sign up
              </span>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Login;