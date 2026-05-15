status: v.optional(v.string());
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const CreateVideoData = mutation({
  args: {
    title: v.string(),
    topic: v.string(),
    script: v.string(),
    videoStyle: v.string(),
    caption: v.any(),
    voice: v.string(),
    uid: v.id("users"),
    createdBy: v.string(),
    credits: v.number(),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db.insert("videoData", {
      title: args.title,
      topic: args.topic,
      script: args.script,
      videoStyle: args.videoStyle,
      caption: args.caption,
      voice: args.voice,
      uid: args.uid,
      createdBy: args.createdBy,
      status: args.status || "pending", // Use provided status or default to pending
    });

    await ctx.db.patch(args.uid, {
      credits: args?.credits - 1,
    });

    return result;
  },
});

export const UpdateVideoRecord = mutation({
  args: {
    recordId: v.id("videoData"),
    audioUrl: v.optional(v.string()),
    images: v.optional(v.string()),
    captionJson: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Build update object dynamically to only update provided fields
    const updateData = {};

    if (args.audioUrl !== undefined) {
      updateData.audioUrl = args.audioUrl;
    }

    if (args.images !== undefined) {
      updateData.images = args.images;
    }

    if (args.captionJson !== undefined) {
      updateData.captionJson = args.captionJson;
    }

    if (args.status !== undefined) {
      updateData.status = args.status;
    }

    const result = await ctx.db.patch(args.recordId, updateData);
    return result;
  },
});

// Optional: Add a dedicated mutation for status updates only
export const UpdateVideoStatus = mutation({
  args: {
    recordId: v.id("videoData"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db.patch(args.recordId, {
      status: args.status,
    });
    return result;
  },
});

export const DeleteVideoById = mutation({
  args: {
    videoId: v.id("videoData"),
  },
  handler: async (ctx, args) => {
    try {
      console.log("Attempting to delete video with ID:", args.videoId);

      // Get the video data first to check if it exists
      const videoData = await ctx.db.get(args.videoId);

      if (!videoData) {
        console.error("Video not found with ID:", args.videoId);
        throw new Error("Video not found");
      }

      console.log("Found video data:", videoData);

      // Delete the video document from the database
      await ctx.db.delete(args.videoId);

      console.log("Video deleted successfully");

      return { success: true, message: "Video deleted successfully" };
    } catch (error) {
      console.error("Error in DeleteVideoById mutation:", error);
      throw new Error(`Failed to delete video: ${error.message}`);
    }
  },
});

export const GetUserVideos = query({
  args: {
    uid: v.id("users"),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("videoData")
      .filter((q) => q.eq(q.field("uid"), args.uid))
      .order("desc")
      .collect();

    return result;
  },
});

export const GetVideoById = query({
  args: {
    videoId: v.id("videoData"),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db.get(args.videoId);
    return result;
  },
});
