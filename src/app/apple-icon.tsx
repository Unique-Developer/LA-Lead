import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(155deg, #0f141f 0%, #1a1420 45%, #0c1222 100%)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "linear-gradient(145deg, #d4af7a, #9a7b3c)",
              boxShadow: "0 6px 22px rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#0c0f16",
              }}
            >
              L
            </span>
          </div>
          <span
            style={{
              fontSize: 13,
              letterSpacing: 4,
              color: "#d4af7a",
              fontWeight: 600,
            }}
          >
            LUMIÈRE
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
