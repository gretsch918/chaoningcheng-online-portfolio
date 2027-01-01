import { useState } from "react";
import { cleanAlt, imageSize } from "../lib/content.js";
import "./Image.css";

// Image that
// - reserves its space from the manifest's width/height (or a given ratio), so nothing jumps,
// - shows a neutral placeholder with the alt text if the file is missing,
// - lazy-loads unless `eager` is set (use eager for images near the top of the page).
export default function Image({ src, alt, ratio, eager = false, fit = "contain", className = "" }) {
  const [failed, setFailed] = useState(false);
  const { width, height } = imageSize(src);
  const text = cleanAlt(alt);
  const aspectRatio = ratio ?? (width && height ? `${width} / ${height}` : "4 / 3");

  return (
    <span
      className={`image image--${fit} ${className}`}
      // Images shown at their own shape never grow past their real width (no blurry upscaling).
      style={{ aspectRatio, maxWidth: !ratio && width ? `${width}px` : undefined }}
    >
      {failed || !src ? (
        <span
          className="image__placeholder"
          {...(text ? { role: "img", "aria-label": text } : { "aria-hidden": true })}
        >
          <span aria-hidden="true">{text}</span>
        </span>
      ) : (
        <img
          src={src}
          alt={text}
          width={width ?? undefined}
          height={height ?? undefined}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
