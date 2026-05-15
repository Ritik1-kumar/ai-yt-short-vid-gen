// app/(main)/create-new-video/_components/Preview.jsx

import React from "react";
import { options } from "./VideoStyle";
import Image from "next/image";

function Preview({ formData }) {
  const selectVideoStyle =
    formData && options.find((item) => item?.name == formData?.videoStyle);
  return (
    <div className="relative">
      <h2 className="mb-3">Preview</h2>
      {!selectVideoStyle?.image ? (
        <div></div>
      ) : (
        <div>
          <Image
            src={selectVideoStyle?.image}
            alt={selectVideoStyle?.name}
            width={1000}
            height={300}
            className="h-[70vh] w-full object-cover rounded-xl"
          />
          <h2
            className={`${formData?.caption?.style} absolute bottom-7 w-full text-center`}
          >
            {formData?.caption?.name}
          </h2>
        </div>
      )}
    </div>
  );
}

export default Preview;
