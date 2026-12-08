/**
 * VisualSupport
 *
 * Renders saved reusable visuals: emoji, uploaded images, and v45 Font Awesome icons.
 */
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getIconDefinition } from "../../data/iconLibrary.js";

// A failed image must not leave a broken-image glyph or an empty cue.
// Key the child by source so replacing an invalid image retries the new one.
function ImageVisual({ source, alt, className, fallback }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={`visual-support visual-emoji ${className}`} role="img" aria-label={alt} data-visual-fallback="image">{fallback}</span>;
  return <span className={`visual-support visual-image-wrapper ${className}`}>
    <img src={source} alt={alt} onError={() => setFailed(true)} />
  </span>;
}

export default function VisualSupport({ visual, className = "", fallback = "⭐" }) {
  const safeVisual = normalizeVisual(visual, fallback);

  if (safeVisual.type === "image" && safeVisual.value) {
    return (
      <ImageVisual key={safeVisual.value} source={safeVisual.value} alt={safeVisual.altText || "Visual support"} className={className} fallback={fallback} />
    );
  }

  if (safeVisual.type === "fontawesome" && safeVisual.value) {
    const iconDefinition = getIconDefinition(safeVisual.value);

    if (iconDefinition) {
      return (
        <span className={`visual-support visual-fontawesome ${className}`} aria-hidden="true">
          <FontAwesomeIcon icon={iconDefinition} />
        </span>
      );
    }
  }

  return (
    <span className={`visual-support visual-emoji ${className}`}
      aria-hidden={safeVisual.type==="emoji"?true:undefined}
      role={safeVisual.type==="emoji"?undefined:"img"}
      aria-label={safeVisual.type==="emoji"?undefined:safeVisual.altText}
      data-visual-fallback={safeVisual.type==="emoji"?undefined:safeVisual.type}>
      {safeVisual.type === "emoji" ? safeVisual.value || fallback : fallback}
    </span>
  );
}

function normalizeVisual(visual, fallback) {
  if (typeof visual === "string") {
    return {
      type: "emoji",
      value: visual || fallback,
      altText: "Visual support",
    };
  }

  if (!visual || typeof visual !== "object") {
    return {
      type: "emoji",
      value: fallback,
      altText: "Visual support",
    };
  }

  if (visual.type === "image") {
    return {
      type: "image",
      value: visual.value,
      altText: visual.altText || "Visual support",
    };
  }

  if (visual.type === "fontawesome") {
    return {
      type: "fontawesome",
      value: visual.value,
      altText: visual.altText || "Icon visual support",
    };
  }

  return {
    type: "emoji",
    value: visual.value || visual.emoji || fallback,
    altText: visual.altText || "Visual support",
  };
}
