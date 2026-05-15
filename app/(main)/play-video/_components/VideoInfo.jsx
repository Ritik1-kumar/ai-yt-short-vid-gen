// app/(main)/play-video/_components/VideoInfo.jsx

"use client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, DownloadIcon, Trash2 } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { useConvex } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";

function VideoInfo({ videoData }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const convex = useConvex();
  const router = useRouter();

  const handleDeleteVideo = async () => {
    if (!videoData?._id) {
      console.error("No video ID found:", videoData);
      alert("Video ID not found. Cannot delete video.");
      return;
    }

    // Show confirmation dialog
    const confirmed = window.confirm(
      "Are you sure you want to delete this video? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);

      console.log("Attempting to delete video with ID:", videoData._id);

      // Call the Convex mutation to delete the video
      const result = await convex.mutation(api.videoData.DeleteVideoById, {
        videoId: videoData._id,
      });

      console.log("Delete result:", result);

      // Redirect to dashboard after successful deletion
      router.push("/dashboard");
    } catch (error) {
      console.error("Error deleting video:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        videoData: videoData,
      });
      alert(
        `Failed to delete video: ${error.message || "Unknown error"}. Please try again.`
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-5 border rounded-xl">
      <div className="flex items-center gap-2 justify-between">
        <Link href={"/dashboard"}>
          <h2 className="flex gap-2 items-center">
            <ArrowLeft />
            Back to Dashboard
          </h2>
        </Link>
        <Button
          variant="destructive"
          onClick={handleDeleteVideo}
          disabled={isDeleting}
          className="flex items-center gap-2"
        >
          <Trash2 size={16} />
          {isDeleting ? "Deleting..." : "Delete Video"}
        </Button>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="mt-5">Project Name: {videoData?.title}</h2>
        <p className="text-gray-500">Script: {videoData?.script}</p>
        <h2>Video Style: {videoData?.videoStyle}</h2>

        <div className="flex gap-2 mt-4">
          {/* <Button>
            <DownloadIcon /> Export & Download
          </Button> */}
        </div>
      </div>
    </div>
  );
}

export default VideoInfo;
