// app/api/create-checkout-session/route.js
import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
  try {
    const { credits, price, userId, stripePriceId } = await request.json();

    let sessionConfig = {
      payment_method_types: ["card"],
      mode: "payment",
      // Updated success URL to redirect to payment success page
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?payment=cancelled`,
      metadata: {
        userId: userId,
        credits: credits.toString(),
      },
      customer_email: undefined, // You can add user email here if available
    };

    // Use predefined Stripe Price ID if provided, otherwise create dynamic product
    if (stripePriceId) {
      sessionConfig.line_items = [
        {
          price: stripePriceId,
          quantity: 1,
        },
      ];
    } else {
      // Fallback to dynamic product creation
      sessionConfig.line_items = [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${credits} Video Generation Credits`,
              description: `Credits for AI video generation - Video Gen App`,
              images: [process.env.NEXT_PUBLIC_APP_URL + "/logo.svg"],
            },
            unit_amount: price * 100, // Convert to cents
          },
          quantity: 1,
        },
      ];
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create(sessionConfig);

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      { error: "Error creating checkout session" },
      { status: 500 }
    );
  }
}
