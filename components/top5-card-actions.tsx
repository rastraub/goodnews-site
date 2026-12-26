"use client";

import { useState } from "react";

function cancelled(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

/**
 * Share, download, and copy run in the reader's browser.
 * Nothing is sent from the server, and no phone number is collected.
 */
export function Top5CardActions({
  title,
  blurb,
  shareUrl,
  imagePath,
  filename,
  whatsAppUrl,
}: {
  title: string;
  blurb: string;
  shareUrl: string;
  imagePath: string;
  filename: string;
  whatsAppUrl: string;
}) {
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setNote("Link copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setNote("Copy the link from the address bar");
    }
  }

  async function share() {
    const canUseFiles = typeof navigator.canShare === "function" && typeof navigator.share === "function";
    if (canUseFiles) {
      try {
        const response = await fetch(imagePath);
        if (response.ok) {
          const blob = await response.blob();
          const file = new File([blob], filename, { type: "image/png" });
          const withFile = { files: [file], title, text: blurb };
          if (navigator.canShare(withFile)) {
            try {
              await navigator.share({ ...withFile, url: shareUrl });
            } catch (error) {
              if (cancelled(error)) return;
              await navigator.share(withFile);
            }
            return;
          }
        }
      } catch (error) {
        if (cancelled(error)) return;
      }
    }
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: blurb, url: shareUrl });
        return;
      } catch (error) {
        if (cancelled(error)) return;
      }
    }
    await copyLink();
  }

  return (
    <div>
      <div className="share">
        <button type="button" onClick={share}>
          Share
        </button>
        <a href={imagePath} download={filename}>
          Download image
        </a>
        <button type="button" onClick={copyLink}>
          {copied ? "Copied" : "Copy link"}
        </button>
        <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
      </div>
      <p className="share-status" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
