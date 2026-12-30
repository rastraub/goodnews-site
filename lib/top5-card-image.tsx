import { ImageResponse } from "next/og";
import { SunMark } from "./brand";
import { ogFonts, ogSize } from "./og";
import { TOP5_CARD_HEIGHT, TOP5_CARD_WIDTH, type Top5CardView } from "./top5-card";
import { siteConfig } from "@/site.config";

const INK = siteConfig.theme.ink;
const CREAM = siteConfig.theme.background;
const GOLD = "#C98612";
const GOLD_SOFT = "#FFF1D2";
const RULE = "#F3E6CC";
const GREEN = "#2E8B66";
const MUTED = "#4A5563";

function PortraitCard({ view }: { view: Top5CardView }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: CREAM,
        padding: "56px 64px 48px",
        color: INK,
        fontFamily: "Inter",
        fontWeight: 600,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <SunMark size={64} />
          <div style={{ display: "flex", marginLeft: 16, fontFamily: "Fraunces", fontSize: 40, fontWeight: 600 }}>{view.name}</div>
        </div>
        <div style={{ display: "flex", color: GOLD, fontSize: 22, fontWeight: 600 }}>{view.dateLabel}</div>
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 32,
          fontFamily: "Fraunces",
          fontSize: 52,
          lineHeight: 1.05,
          fontWeight: 600,
          letterSpacing: -1,
        }}
      >
        {view.title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 20 }}>
        {view.lines.map((line, index) => (
          <div key={`${index}-${line.title}`} style={{ display: "flex", flexDirection: "column", height: 152 }}>
            <div style={{ display: "flex", height: 2, background: RULE }} />
            <div style={{ display: "flex", alignItems: "center", height: 150 }}>
              <div
                style={{
                  display: "flex",
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  background: GOLD_SOFT,
                  color: GOLD,
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "Fraunces",
                  fontSize: 32,
                  fontWeight: 600,
                  marginRight: 22,
                }}
              >
                {String(index + 1)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", width: 866 }}>
                <div
                  style={{
                    display: "block",
                    width: 866,
                    color: GOLD,
                    fontSize: 18,
                    fontWeight: 600,
                    letterSpacing: 1.2,
                    textTransform: "uppercase",
                    lineClamp: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {line.place}
                </div>
                <div
                  style={{
                    display: "block",
                    width: 866,
                    marginTop: 6,
                    fontFamily: "Fraunces",
                    fontSize: 34,
                    lineHeight: 1.16,
                    fontWeight: 600,
                    lineClamp: 2,
                    overflow: "hidden",
                    maxHeight: 80,
                  }}
                >
                  {line.title}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", paddingTop: 16 }}>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 600 }}>{view.readLine}</div>
        <div style={{ display: "flex", marginTop: 8, fontSize: 24, fontWeight: 600, color: GREEN }}>{view.emailLine}</div>
      </div>
    </div>
  );
}

function LandscapeCard({ view }: { view: Top5CardView }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: CREAM,
        padding: "36px 48px 32px",
        color: INK,
        fontFamily: "Inter",
        fontWeight: 600,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <SunMark size={48} />
          <div style={{ display: "flex", marginLeft: 12, fontFamily: "Fraunces", fontSize: 32, fontWeight: 600 }}>{view.name}</div>
        </div>
        <div style={{ display: "flex", color: GOLD, fontSize: 20, fontWeight: 600 }}>{view.dateLabel}</div>
      </div>
      <div style={{ display: "flex", marginTop: 14, fontFamily: "Fraunces", fontSize: 36, fontWeight: 600 }}>{view.title}</div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 10 }}>
        {view.lines.map((line, index) => (
          <div key={`${index}-${line.ogTitle}`} style={{ display: "flex", alignItems: "center", height: 62 }}>
            <div style={{ display: "flex", width: 36, fontFamily: "Fraunces", fontSize: 26, fontWeight: 600, color: GOLD }}>{String(index + 1)}</div>
            <div
              style={{
                display: "block",
                width: 250,
                color: GOLD,
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: 0.6,
                textTransform: "uppercase",
                lineClamp: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {line.ogPlace}
            </div>
            <div
              style={{
                display: "block",
                width: 780,
                marginLeft: 12,
                fontFamily: "Fraunces",
                fontSize: 26,
                fontWeight: 600,
                lineClamp: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {line.ogTitle}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", marginTop: "auto", justifyContent: "space-between", fontSize: 20, fontWeight: 600, color: MUTED }}>
        <div style={{ display: "flex" }}>{view.readLine}</div>
        <div style={{ display: "flex", color: GREEN }}>{view.emailLine}</div>
      </div>
    </div>
  );
}

export function renderTop5CardImage(kind: "portrait" | "landscape", view: Top5CardView) {
  const portrait = kind === "portrait";
  return new ImageResponse(portrait ? <PortraitCard view={view} /> : <LandscapeCard view={view} />, {
    width: portrait ? TOP5_CARD_WIDTH : ogSize.width,
    height: portrait ? TOP5_CARD_HEIGHT : ogSize.height,
    fonts: ogFonts(),
  });
}
