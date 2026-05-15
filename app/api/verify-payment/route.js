// app/api/verify-payment/route.js
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export async function POST(request) {
  try {
    const { sessionId, userId } = await request.json();

    console.log("🔍 Verifying payment for session:", sessionId);
    console.log("👤 User ID:", userId);

    if (!sessionId || !userId) {
      return NextResponse.json(
        { success: false, error: "Missing session ID or user ID" },
        { status: 400 }
      );
    }

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    console.log("💳 Stripe session status:", session.payment_status);
    console.log("📋 Session metadata:", session.metadata);

    // Check if payment was successful
    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { success: false, error: "Payment was not completed" },
        { status: 400 }
      );
    }

    // Get credits from metadata
    const { credits } = session.metadata;

    if (!credits) {
      return NextResponse.json(
        { success: false, error: "Credits information not found in payment" },
        { status: 400 }
      );
    }

    const creditsToAdd = parseInt(credits);

    // Check if credits were already added (prevent double-adding)
    const existingRecord = await convex.query(
      api.billing.CheckPaymentProcessed,
      {
        paymentId: session.payment_intent || session.id,
      }
    );

    if (existingRecord) {
      console.log("⚠️ Credits already added for this payment");
      return NextResponse.json({
        success: true,
        credits: creditsToAdd,
        message: "Credits already added",
        alreadyProcessed: true,
      });
    }

    // Add credits to user account
    console.log(`➕ Adding ${creditsToAdd} credits to user ${userId}`);

    const result = await convex.mutation(api.billing.AddCreditsToUser, {
      userId: userId,
      credits: creditsToAdd,
      paymentId: session.payment_intent || session.id,
      amount: session.amount_total || 0,
    });

    console.log("✅ Credits added successfully:", result);

    return NextResponse.json({
      success: true,
      credits: creditsToAdd,
      newBalance: result.newCredits,
      message: `Successfully added ${creditsToAdd} credits to your account`,
    });
  } catch (error) {
    console.error("❌ Error verifying payment:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Payment verification failed" },
      { status: 500 }
    );
  }
}
