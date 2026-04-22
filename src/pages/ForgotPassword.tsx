import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "@/services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card, CardContent, CardDescription,
  CardFooter, CardHeader, CardTitle
} from "@/components/ui/card";

import { ArrowLeft, Mail, Send } from "lucide-react";
import { toast } from "@/components/ui/sonner";

const ForgotPassword = () => {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔥 EMAIL VALIDATION
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email is required");
      return;
    }

    if (!isValidEmail(email)) {
      toast.error("Invalid email format");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/api/auth/send-otp", { email });

      toast.success("OTP sent successfully!", {
        description: `OTP sent to ${email}`,
      });

      // 🔥 NAVIGATE WITH EMAIL
      navigate("/verify-otp", {
        state: { email }
      });

    } catch (error: any) {

      console.error(error);

      toast.error(
        error?.response?.data?.message ||
        "Failed to send OTP"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">

      <Card className="w-full max-w-md border-border shadow-lg">

        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Mail className="h-6 w-6 text-primary-foreground" />
          </div>

          <CardTitle className="text-2xl font-bold">
            Forgot Password
          </CardTitle>

          <CardDescription>
            Enter your registered email. We’ll send OTP to verify.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSendOTP}>

          <CardContent className="space-y-4">

            <div className="space-y-2">
              <Label>Email Address</Label>

              <Input
                type="email"
                placeholder="admin@eps.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

          </CardContent>

          <CardFooter className="flex-col gap-3">

            {/* SEND OTP */}
            <Button
              type="submit"
              className="w-full gap-2"
              disabled={loading}
            >
              <Send className="h-4 w-4" />
              {loading ? "Sending..." : "Send OTP"}
            </Button>

            {/* BACK */}
            <Button
              type="button"
              variant="ghost"
              className="w-full gap-2"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Button>

          </CardFooter>

        </form>

      </Card>

    </div>
  );
};

export default ForgotPassword;