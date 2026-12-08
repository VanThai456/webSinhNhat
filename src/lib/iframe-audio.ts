export const IFRAME_AUDIO_STOP_MESSAGE = "thiep-moi:stop-audio";
export const IFRAME_AUDIO_ALLOW_MESSAGE = "thiep-moi:allow-audio";

export function stopIframeAudio(iframe: HTMLIFrameElement | null) {
  if (!iframe) {
    return;
  }

  try {
    iframe.contentWindow?.postMessage(
      { type: IFRAME_AUDIO_STOP_MESSAGE },
      window.location.origin,
    );
  } catch {
    // Ignore cross-origin iframe access errors.
  }

  try {
    const iframeDoc = iframe.contentDocument;
    iframeDoc?.querySelectorAll("audio").forEach((audioEl) => {
      audioEl.muted = true;
      audioEl.pause();
      audioEl.currentTime = 0;
    });
  } catch {
    // Ignore cross-origin iframe access errors.
  }
}

export function allowIframeAudio(iframe: HTMLIFrameElement | null) {
  if (!iframe) {
    return;
  }

  try {
    const iframeDoc = iframe.contentDocument;
    iframeDoc?.querySelectorAll("audio").forEach((audioEl) => {
      audioEl.muted = false;
    });
  } catch {
    // Ignore cross-origin iframe access errors.
  }

  try {
    iframe.contentWindow?.postMessage(
      { type: IFRAME_AUDIO_ALLOW_MESSAGE },
      window.location.origin,
    );
  } catch {
    // Ignore cross-origin iframe access errors.
  }
}
