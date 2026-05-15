// convex/billing.js
import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";

// Add credits to user account after successful payment
export const AddCreditsToUser = mutation({
  args: {
    userId: v.id("users"),
    credits: v.number(),
    paymentId: v.string(), // Stripe payment intent ID
    amount: v.number(), // Amount paid in cents
  },
  handler: async (ctx, args) => {
    try {
      // Get current user data
      const user = await ctx.db.get(args.userId);

      if (!user) {
        throw new Error("User not found");
      }

      // Update user credits
      const newCredits = user.credits + args.credits;

      await ctx.db.patch(args.userId, {
        credits: newCredits,
      });

      // Create billing history record
      await ctx.db.insert("billingHistory", {
        userId: args.userId,
        stripePaymentId: args.paymentId,
        credits: args.credits,
        amount: args.amount,
        currency: "usd",
        status: "completed",
        packageType:
          args.credits <= 10
            ? "basic"
            : args.credits <= 50
              ? "standard"
              : args.credits <= 100
                ? "premium"
                : "enterprise",
        createdAt: Date.now(),
      });

      // Log the transaction
      console.log(
        `Added ${args.credits} credits to user ${args.userId}. New balance: ${newCredits}`
      );

      return {
        success: true,
        newCredits,
        message: `Successfully added ${args.credits} credits to your account`,
      };
    } catch (error) {
      console.error("Error adding credits:", error);
      throw new Error(`Failed to add credits: ${error.message}`);
    }
  },
});

// Get user's current credit balance
export const GetUserCredits = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    return user ? user.credits : 0;
  },
});

// Get user's billing history
export const GetUserBillingHistory = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const billingHistory = await ctx.db
      .query("billingHistory")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();

    return billingHistory;
  },
});

// Check if payment was already processed (prevent duplicate credit additions)
export const CheckPaymentProcessed = query({
  args: {
    paymentId: v.string(),
  },
  handler: async (ctx, args) => {
    const existingRecord = await ctx.db
      .query("billingHistory")
      .withIndex("by_payment_id", (q) =>
        q.eq("stripePaymentId", args.paymentId)
      )
      .first();

    return existingRecord;
  },
});

// Deduct credits when user generates a video
export const DeductCredits = mutation({
  args: {
    userId: v.id("users"),
    creditsToDeduct: v.number(),
  },
  handler: async (ctx, args) => {
    try {
      const user = await ctx.db.get(args.userId);

      if (!user) {
        throw new Error("User not found");
      }

      if (user.credits < args.creditsToDeduct) {
        throw new Error("Insufficient credits");
      }

      const newCredits = user.credits - args.creditsToDeduct;

      await ctx.db.patch(args.userId, {
        credits: newCredits,
      });

      return {
        success: true,
        newCredits,
        message: `${args.creditsToDeduct} credits deducted. Remaining: ${newCredits}`,
      };
    } catch (error) {
      console.error("Error deducting credits:", error);
      throw new Error(`Failed to deduct credits: ${error.message}`);
    }
  },
});
