import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ArrowLeft, ShieldCheck, RefreshCw } from "lucide-react";
import { toast } from "@/components/ui/sonner";

const MOCK_OTP = "123456";

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string })?.email || "";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (otp === MOCK_OTP) {
        toast.success("OTP verified successfully!");
        navigate("/change-password", { state: { email, verified: true } });
      } else {
        toast.error("Invalid OTP", {
          description: "The OTP you entered is incorrect. Please try again.",
        });
        setOtp("");
      }
    }, 1000);
  };

  const handleResend = () => {
    setResending(true);
    setTimeout(() => {
      setResending(false);
      toast.success("OTP resent!", {
        description: `A new OTP has been sent to ${email}`,
      });
    }, 1500);
  };

  if (!email) {
    navigate("/forgot-password");
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <ShieldCheck className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            Verify OTP
          </CardTitle>
          <CardDescription>
            Enter the 6-digit code sent to{" "}
            <span className="font-medium text-foreground">{email}</span>
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleVerify}>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Demo OTP: <span className="font-mono font-semibold text-foreground">123456</span>
            </p>
          </CardContent>
          <CardFooter className="flex-col gap-3">
            <Button type="submit" className="w-full gap-2" disabled={loading || otp.length !== 6}>
              <ShieldCheck className="h-4 w-4" />
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={handleResend}
              disabled={resending}
            >
              <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
              {resending ? "Resending..." : "Resend OTP"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full gap-2"
              onClick={() => navigate("/forgot-password")}
            >
              <ArrowLeft className="h-4 w-4" />
              Change Email
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default VerifyOTP;
