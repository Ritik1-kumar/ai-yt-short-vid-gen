// app/_components/RemotionComposition.jsx

"use client";
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

function RemotionComposition({ videoData, setDurationInFrame }) {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const [allImagesLoaded, setAllImagesLoaded] = useState(false);

  // Parse the captions JSON string into an array
  let captions = [];
  try {
    if (videoData?.captionJson) {
      captions =
        typeof videoData.captionJson === "string"
          ? JSON.parse(videoData.captionJson)
          : videoData.captionJson;
    }
  } catch (error) {
    console.error("Error parsing captions JSON:", error);
    captions = [];
  }

  // Parse the images JSON string into an array
  let imageList = [];
  try {
    if (videoData?.images) {
      imageList =
        typeof videoData.images === "string"
          ? JSON.parse(videoData.images)
          : videoData.images;
    }
  } catch (error) {
    console.error("Error parsing images JSON:", error);
    imageList = [];
  }

  const getDurationFrame = () => {
    if (!captions || captions.length === 0) {
      return 100;
    }
    const totalDuration = captions[captions.length - 1]?.end * fps;
    return totalDuration || 100;
  };

  useEffect(() => {
    if (videoData && captions && setDurationInFrame) {
      const duration = getDurationFrame();
      setDurationInFrame(duration);
    }
  }, [videoData, captions, setDurationInFrame]);

  const totalDuration = getDurationFrame();
  const getCurrentCaption = () => {
    const currentTime = frame / fps;
    const currentCaption = captions?.find(
      (item) => currentTime >= item?.start && currentTime <= item?.end
    );
    return currentCaption ? currentCaption?.word : "";
  };

  return (
    <div>
      {/* Hidden preloaded images - these load immediately and stay in browser cache */}
      <div style={{ display: "none" }}>
        {imageList.map((src, index) => (
          <img
            key={`preload-${index}`}
            src={src}
            onLoad={() => {
              // Check if all images are loaded
              const loadedImages = document.querySelectorAll("img[src]").length;
              if (loadedImages >= imageList.length && !allImagesLoaded) {
                setAllImagesLoaded(true);
              }
            }}
            alt=""
          />
        ))}
      </div>

      <AbsoluteFill>
        {imageList.map((item, index) => {
          const startTime = Math.floor(
            (index * totalDuration) / imageList.length
          );
          const sequenceDuration = Math.floor(totalDuration / imageList.length);

          const getScale = (index) => {
            const startFrame = startTime;
            const midFrame = startTime + sequenceDuration / 2;
            const endFrame = startTime + sequenceDuration;

            return interpolate(
              frame,
              [startFrame, midFrame, endFrame],
              index % 2 === 0 ? [1, 1.8, 1] : [1.8, 1, 1.8],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }
            );
          };

          return (
            <Sequence
              key={index}
              from={startTime}
              durationInFrames={sequenceDuration}
            >
              <AbsoluteFill>
                <Img
                  src={item}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${getScale(index)})`,
                    // Force hardware acceleration
                    willChange: "transform",
                    backfaceVisibility: "hidden",
                    // Prevent any rendering delays
                    imageRendering: "auto",
                  }}
                />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          color: "white",
          justifyContent: "center",
          bottom: 100,
          height: 150,
          top: undefined,
          textAlign: "center",
        }}
      >
        <h2
          className={
            videoData?.caption?.style || "text-white text-3xl font-bold"
          }
        >
          {getCurrentCaption()}
        </h2>
      </AbsoluteFill>

      {videoData?.audioUrl && <Audio src={videoData?.audioUrl} />}
    </div>
  );
}

export default RemotionComposition;
