// app/(main)/dashboard/_components/VideoList.jsx

"use client";

import { useAuthContext } from "@/app/provider";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { useConvex } from "convex/react";
import { RefreshCcw } from "lucide-react";
import moment from "moment/moment";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

function VideoList() {
  const [videoList, setVideoList] = useState([]);
  const convex = useConvex();
  const { user } = useAuthContext();

  useEffect(() => {
    user && GetUserVideoList();
  }, [user]);

  const GetUserVideoList = async () => {
    // user All videos
    const result = await convex.query(api.videoData.GetUserVideos, {
      uid: user?._id,
    });

    setVideoList(result);
    console.log(result);
    const isPendingVideo = result?.find((item) => item.status == "pending");
    isPendingVideo && GetPendingVideoStatus(isPendingVideo);
  };

  // Helper function to safely parse images
  const getFirstImage = (video) => {
    try {
      if (!video?.images) return null;

      // If images is already an array, use it directly
      if (Array.isArray(video.images)) {
        return video.images[0] || null;
      }

      // If images is a string, try to parse it as JSON
      if (typeof video.images === "string") {
        const parsedImages = JSON.parse(video.images);
        return Array.isArray(parsedImages) && parsedImages.length > 0
          ? parsedImages[0]
          : null;
      }
      return null;
    } catch (error) {
      console.error("Error parsing video images:", error);
      return null;
    }
  };

  const GetPendingVideoStatus = (pendingVideo) => {
    const intervalId = setInterval(async () => {
      // Get Video data by Id
      const result = await convex.query(api.videoData.GetVideoById, {
        videoId: pendingVideo?._id,
      });

      if (result?.status == "completed") {
        clearInterval(intervalId);
        console.log("Video Process Completed");
        GetUserVideoList(); // Refresh the video list after completion
      }
      console.log("Still pending ...");
    }, 5000);
  };

  return (
    <div>
      {videoList?.length == 0 ? (
        <div className="flex flex-col items-center justify-center mt-28 gap-5 p-5 border border-dashed rounded-xl py-16">
          <Image src={"/logo.svg"} alt="Logo" width={60} height={60} />
          <h2 className="text-gray-400 text-lg">
            You dont have any videos created. Create new one
          </h2>
          <Link href={"/create-new-video"}>
            <Button>+ Create New Video</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-5 lg:grid-cols-3 gap-5 mt-10">
          {videoList.map((video, index) => {
            const firstImage = getFirstImage(video);

            return (
              <Link key={index} href={"/play-video/" + video?._id}>
                <div className="relative">
                  {firstImage ? (
                    video?.status === "completed" ? (
                      <img
                        src={firstImage}
                        alt={video?.title}
                        className="w-full rounded-xl aspect-[2/3] object-cover"
                      />
                    ) : (
                      <div className="aspect-[2/3] p-5 w-full rounded-xl bg-slate-900 flex items-center justify-center gap-2">
                        <RefreshCcw className="animate-spin mr-2" />

                        <h2>Generating...</h2>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500">No Image</span>
                    </div>
                  )}

                  <div className="absolute bottom-3 px-5 w-full">
                    <h2>{video?.title}</h2>

                    <h2 className="text-sm">
                      {moment(video?._creationTime).fromNow()}
                    </h2>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default VideoList;
