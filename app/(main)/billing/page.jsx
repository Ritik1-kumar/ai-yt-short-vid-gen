"use client";
import React, { useState } from "react";
import { Gem, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuthContext } from "@/app/provider";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";

// Initialize Stripe
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
);

function BillingPage() {
  const [loading, setLoading] = useState(null);
  const { user } = useAuthContext();
  const router = useRouter();

  // Credit packages configuration with Stripe Price IDs
  const creditPackages = [
    {
      id: "basic",
      credits: 10,
      price: 1,
      stripePriceId: "price_1RbxsjE8ZRUXcvaUF9WjK63n",
    },
    {
      id: "standard",
      credits: 50,
      price: 5,
      stripePriceId: "price_1RbxtNE8ZRUXcvaU5BEUmJG3",
    },
    {
      id: "premium",
      credits: 100,
      price: 9,
      stripePriceId: "price_1RbxtrE8ZRUXcvaUTPLzJTXy",
    },
    {
      id: "enterprise",
      credits: 200,
      price: 15,
      stripePriceId: "price_1Rbxu7E8ZRUXcvaUwCDLdPQf",
    },
  ];

  const handlePurchase = async (packageData) => {
    if (!user) {
      alert("Please sign in to purchase credits");
      return;
    }

    setLoading(packageData.id);

    try {
      // Create checkout session
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          credits: packageData.credits,
          price: packageData.price,
          stripePriceId: packageData.stripePriceId,
          userId: user._id,
        }),
      });

      const { sessionId } = await response.json();

      // Redirect to Stripe Checkout
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({
        sessionId: sessionId,
      });

      if (error) {
        console.error("Stripe error:", error);
        alert("Payment failed. Please try again.");
      }
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment failed. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen text-white">
      <div className="max-w-3xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold">Credits</h1>
        </div>

        {/* Current Credits Remaining */}
        <Card className="border mb-8">
          <CardContent className="">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold mb-1">
                  Total Credits Left
                </h2>
                <p className="text-md">1 Credit = 1 Video</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-semibold">
                  {user?.credits} Credits
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <p className="text-zinc-400 px-2.5 mb-8">
          When your credit balance reaches 0, your Video generation will stop
          working. Add Credits balance topped up!
        </p>

        {/* Buy More Credits Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold mb-6">Buy More Credits</h2>

          <div className="space-y-4">
            {creditPackages.map((pkg) => (
              <Card key={pkg.id} className="">
                <CardContent className="">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-zinc-800">
                        <Gem className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-lg font-medium text-white">
                        {pkg.credits} Credits
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-lg font-semibold text-white">
                        {pkg.price} $
                      </span>
                      <Button
                        onClick={() => handlePurchase(pkg)}
                        disabled={loading === pkg.id}
                        className="bg-white text-black hover:bg-gray-200 font-medium"
                      >
                        {loading === pkg.id ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            Processing...
                          </div>
                        ) : (
                          "Buy Now"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BillingPage;
