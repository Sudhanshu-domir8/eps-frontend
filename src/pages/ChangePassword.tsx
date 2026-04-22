import { useState, useEffect } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card, CardContent, CardDescription, CardFooter,
  CardHeader, CardTitle
} from "@/components/ui/card";
import { Eye, EyeOff, KeyRound, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "@/components/ui/sonner";

// 🔥 OPTIONAL RBAC (only if login-based change password)
import { hasPermission } from "@/utils/permission";

const ChangePassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { email, verified } =
    (location.state as { email?: string; verified?: boolean }) || {};

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ FIX: proper redirect (NO LOOP)
  if (!verified) {
    return <Navigate to="/forgot-password" />;
  }

  // 🔥 OPTIONAL: agar tu chaahe login user ke liye restriction
  // if (!hasPermission("USER_CHANGE_PASSWORD")) {
  //   return <Navigate to="/dashboard" />;
  // }

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const isMinLength = newPassword.length >= 8;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isMinLength) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    if (!passwordsMatch) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      toast.success("Password changed successfully!");
      navigate("/");
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border shadow-lg">

        <CardHeader className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <KeyRound className="h-6 w-6 text-white" />
          </div>

          <CardTitle>Change Password</CardTitle>

          <CardDescription>
            Set new password for{" "}
            <span className="font-medium">{email}</span>
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">

            {/* NEW PASSWORD */}
            <div>
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showNew ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>

              {newPassword && (
                <p className={`text-xs ${isMinLength ? "text-green-600" : "text-red-500"}`}>
                  {isMinLength ? "✓" : "✗"} Min 8 characters
                </p>
              )}
            </div>

            {/* CONFIRM */}
            <div>
              <Label>Confirm Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showConfirm ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>

              {confirmPassword && (
                <p className={`text-xs ${passwordsMatch ? "text-green-600" : "text-red-500"}`}>
                  {passwordsMatch ? "✓ Match" : "✗ Not match"}
                </p>
              )}
            </div>

          </CardContent>

          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={loading || !isMinLength || !passwordsMatch}
            >
              {loading ? "Updating..." : "Update Password"}
            </Button>
          </CardFooter>

        </form>
      </Card>
    </div>
  );
};

export default ChangePassword;