"use client";

import React from "react";
import "../../../assets/css/components/feedback/loading/loading.css";
import Spinner from "../spinner";

// Figma Loading Overlay: Background/Transparent/Overlay üzerinde Lg Spinner (Icon/on-dark).
const Loading = () => {
  return (
    <div className="har-loading">
      <Spinner size="lg" />
    </div>
  );
};

Loading.displayName = "Loading";
export default Loading;
