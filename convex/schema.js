import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    pictureURL: v.string(),
    credits: v.number(),
  }),
  videoData: defineTable({
    title: v.string(),
    topic: v.string(),
    script: v.string(),
    videoStyle: v.string(),
    caption: v.any(),
    voice: v.string(),
    images: v.optional(v.string()),
    audioUrl: v.optional(v.string()),
    captionJson: v.optional(v.string()),
    uid: v.id("users"),
    createdBy: v.string(),
    status: v.optional(v.string()),
  }).index("by_user", ["uid"]),

  // New billing history table
  billingHistory: defineTable({
    userId: v.id("users"),
    stripePaymentId: v.string(),
    stripeSessionId: v.optional(v.string()),
    credits: v.number(),
    amount: v.number(), // Amount in cents
    currency: v.string(),
    status: v.string(), // 'completed', 'pending', 'failed'
    packageType: v.string(), // 'basic', 'standard', 'premium'
    createdAt: v.number(), // timestamp
  })
    .index("by_user", ["userId"])
    .index("by_payment_id", ["stripePaymentId"]),
});
