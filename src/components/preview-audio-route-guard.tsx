"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  stopIframeAudio,
  stopParentPreviewAudioIfRouteChanged,
} from "@/lib/iframe-audio";

/**
 * Ensures any cached or lingering preview iframe from another route stops and unloads
 * immediately when the user navigates away (including Next.js Activity route caching).
 */
export function PreviewAudioRouteGuard() {
  const pathname = usePathname();

  useEffect(() => {
    stopParentPreviewAudioIfRouteChanged(pathname);
    document
      .querySelectorAll<HTMLIFrameElement>('iframe[data-preview-iframe="true"]')
      .forEach((iframe) => {
        if (iframe.dataset.ownerPath !== pathname) {
          stopIframeAudio(iframe, { unload: true });
        }
      });
  }, [pathname]);

  return null;
}
