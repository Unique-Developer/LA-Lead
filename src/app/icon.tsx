import { ImageResponse } from "next/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 40,
          border: "1px solid rgba(212,175,122,0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "linear-gradient(145deg, #d4af7a, #9a7b3c)",
              boxShadow: "0 8px 28px rgba(0,0,0,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#0c0f16",
              }}
            >
              L
            </span>
          </div>
          <span
            style={{
              fontSize: 15,
              letterSpacing: 5,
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
