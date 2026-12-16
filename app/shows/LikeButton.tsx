"use client";

import { useState } from "react";

export default function LikeButton({
  className,
}: {
  className?: string;
}) {
  const [likes, setLikes] = useState(0);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setLikes((currentLikes) => currentLikes + 1);
      }}
      className={className}
    >
      👍 {likes}
    </button>
  );
}