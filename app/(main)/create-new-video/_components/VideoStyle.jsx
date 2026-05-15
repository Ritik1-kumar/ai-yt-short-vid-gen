// app/(main)/create-new-video/_components/VideoStyle.jsx

import Image from "next/image";
import React, { useState } from "react";

export const options = [
  {
    name: "Realistic",
    image: "/realistic.png",
  },
  {
    name: "Cinematic",
    image: "/cinematic.png",
  },
  {
    name: "Cartoon",
    image: "/3d.png",
  },
  {
    name: "Watercolor",
    image: "/watercolor.png",
  },
  {
    name: "Cyberpunk",
    image: "/cyberpunk.png",
  },
  {
    name: "GTA",
    image: "/gta.png",
  },
  {
    name: "Anime",
    image: "/anim.png",
  },
];

function VideoStyle({ onHandleInputChange }) {
  const [selectedStyle, setSelectedStyle] = useState();
  return (
    <div className="mt-5">
      <h2>Video Styles</h2>
      <p className="text-sm text-gray-400 mb-1">Select video style</p>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {options.map((option, index) => (
          <div
            className="relative"
            onClick={() => {
              setSelectedStyle(option.name);
              onHandleInputChange("videoStyle", option.name);
            }}
            key={index}
          >
            <Image
              src={option.image}
              alt={option.name}
              width={500}
              height={120}
              className={`h-[110px] lg:h-[130px] xl:h-[180px] object-cover rounded-lg p-1 hover:border border-gray-300 cursor-pointer ${option.name == selectedStyle && "border"}`}
            />
            <h4 className="absolute bottom-1 text-center w-full">
              {option.name}
            </h4>
          </div>
        ))}
      </div>
    </div>
  );
}

export default VideoStyle;
