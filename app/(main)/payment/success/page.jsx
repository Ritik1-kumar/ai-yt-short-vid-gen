// app/payment/success/page.jsx
"use client";
import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/app/provider";

function PaymentSuccessPage() {
  const [status, setStatus] = useState("checking"); // checking, success, error
  const [message, setMessage] = useState("Verifying your payment...");
  const [credits, setCredits] = useState(0);
  const [isProcessed, setIsProcessed] = useState(false); // Prevent multiple processing
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, refreshUser } = useAuthContext(); // Add refreshUser if available

  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId || !user || isProcessed) {
      if (!sessionId || !user) {
        setStatus("error");
        setMessage("Missing payment information or user not logged in");
      }
      return;
    }

    verifyPaymentAndAddCredits();
  }, [sessionId, user, isProcessed]);

  const verifyPaymentAndAddCredits = async () => {
    try {
      setStatus("checking");
      setMessage("Verifying your payment...");
      setIsProcessed(true); // Mark as processed to prevent re-execution

      // Call API to verify payment and add credits
      const response = await fetch("/api/verify-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: sessionId,
          userId: user._id,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus("success");
        setMessage(
          `Payment successful! ${data.credits} credits have been added to your account.`
        );
        setCredits(data.credits);

        // Refresh user data if refreshUser function is available
        if (refreshUser) {
          await refreshUser();
        }
      } else {
        setStatus("error");
        setMessage(data.error || "Payment verification failed");
        setIsProcessed(false); // Allow retry on error
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      setStatus("error");
      setMessage("An error occurred while verifying your payment");
      setIsProcessed(false); // Allow retry on error
    }
  };

  const handleContinue = () => {
    // Use Next.js router for navigation - this is the proper way
    router.push("/dashboard");
  };

  const handleRetry = () => {
    setIsProcessed(false); // Reset processed flag
    verifyPaymentAndAddCredits();
  };

  const handleBackToBilling = () => {
    router.push("/billing");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border">
        <CardContent className="p-8 text-center">
          {status === "checking" && (
            <>
              <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin text-white" />
              <h1 className="text-2xl font-bold mb-2">Processing Payment</h1>
              <p className="text-gray-400 mb-6">{message}</p>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-white" />
              <h1 className="text-2xl font-bold mb-2 text-white">
                Payment Successful!
              </h1>
              <p className="text-gray-400 mb-4">{message}</p>
              <div className="bg-black rounded-lg p-4 mb-6">
                <p className="text-md text-gray-400">Credits Added</p>
                <p className="text-3xl font-bold text-white">{credits}</p>
              </div>
              <Button
                onClick={handleContinue}
                className="w-full bg-gray-950 hover:bg-black text-white"
              >
                Continue to Dashboard
              </Button>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle className="w-16 h-16 mx-auto mb-4 text-white" />
              <h1 className="text-2xl font-bold mb-2 text-white">
                Payment Error
              </h1>
              <p className="text-gray-400 mb-6">{message}</p>
              <div className="space-y-3">
                <Button
                  onClick={handleRetry}
                  variant="outline"
                  className="w-full border text-white hover:bg-gray-700"
                >
                  Try Again
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleBackToBilling}
                  className="w-full text-white"
                >
                  Back to Billing
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default PaymentSuccessPage;
