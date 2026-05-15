// app/api/webhooks/stripe/route.js
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

// This is your Stripe webhook secret (get this from Stripe Dashboard)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request) {
  console.log("🔔 Webhook received!");

  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  console.log("📝 Webhook signature:", sig ? "Present" : "Missing");
  console.log("🔑 Endpoint secret:", endpointSecret ? "Present" : "Missing");

  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
    console.log("✅ Webhook signature verified successfully");
  } catch (err) {
    console.error(`❌ Webhook signature verification failed:`, err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  console.log("🎯 Event type:", event.type);
  console.log("📊 Event data:", JSON.stringify(event.data.object, null, 2));

  try {
    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object;
        console.log("🛒 Checkout session completed:", session.id);
        console.log("💰 Amount total:", session.amount_total);
        console.log("💳 Payment intent:", session.payment_intent);
        console.log("📋 Metadata:", session.metadata);

        // Get the metadata from the session
        const { userId, credits } = session.metadata;

        if (userId && credits) {
          console.log(
            `🎯 Processing credits for user ${userId}: ${credits} credits`
          );

          try {
            // Add credits to user account via Convex
            const result = await convex.mutation(api.billing.AddCreditsToUser, {
              userId: userId,
              credits: parseInt(credits),
              paymentId: session.payment_intent || session.id,
              amount: session.amount_total || 0,
            });

            console.log("✅ Credits added successfully:", result);
          } catch (convexError) {
            console.error("❌ Convex mutation failed:", convexError);
            throw convexError;
          }
        } else {
          console.error("❌ Missing userId or credits in metadata");
          console.log("Available metadata:", session.metadata);
        }
        break;

      case "payment_intent.succeeded":
        const paymentIntent = event.data.object;
        console.log("💳 Payment succeeded:", paymentIntent.id);
        console.log("📋 Payment metadata:", paymentIntent.metadata);
        // You can handle this event too if needed
        break;

      default:
        console.log(`⚠️ Unhandled event type ${event.type}`);
    }

    console.log("✅ Webhook processed successfully");
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("❌ Error processing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed", details: error.message },
      { status: 500 }
    );
  }
}
