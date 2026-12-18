export const IFRAME_AUDIO_STOP_MESSAGE = "thiep-moi:stop-audio";
export const IFRAME_AUDIO_ALLOW_MESSAGE = "thiep-moi:allow-audio";
export const IFRAME_AUDIO_STATE_MESSAGE = "thiep-moi:audio-state";
export const IFRAME_AUDIO_TOGGLE_MESSAGE = "thiep-moi:toggle-audio";
export const IFRAME_AUDIO_SYNC_MESSAGE = "thiep-moi:sync-audio";

export interface StopIframeAudioOptions {
  unload?: boolean;
}

let parentAudio: HTMLAudioElement | null = null;
let activeSessionId: string | null = null;
let activeOwnerPath: string | null = null;
let activeOwnerIframe: HTMLIFrameElement | null = null;
let bridgeListenerBound = false;

function broadcastParentAudioState() {
  if (!activeOwnerIframe || !activeSessionId || typeof window === "undefined") {
    return;
  }

  try {
    activeOwnerIframe.contentWindow?.postMessage(
      {
        playing: Boolean(parentAudio && !parentAudio.paused),
        sessionId: activeSessionId,
        type: IFRAME_AUDIO_STATE_MESSAGE,
      },
      window.location.origin,
    );
  } catch {
    // Ignore detached iframe errors
  }
}

function ensureParentBridgeListener() {
  if (bridgeListenerBound || typeof window === "undefined") {
    return;
  }
  bridgeListenerBound = true;

  window.addEventListener("message", (event: MessageEvent) => {
    if (event.origin !== window.location.origin) {
      return;
    }
    const payload = event.data as { sessionId?: string; type?: string } | null;
    if (!payload?.type) {
      return;
    }

    if (payload.type === IFRAME_AUDIO_TOGGLE_MESSAGE) {
      const musicPayload = event.data as {
        musicSrc?: string;
        sessionId?: string;
      } | null;
      toggleParentPreviewAudio(payload.sessionId, musicPayload?.musicSrc);
    } else if (payload.type === IFRAME_AUDIO_SYNC_MESSAGE) {
      if (
        activeSessionId &&
        (!payload.sessionId || payload.sessionId === activeSessionId)
      ) {
        broadcastParentAudioState();
      }
    }
  });
}

function getParentAudio(): HTMLAudioElement {
  if (!parentAudio) {
    parentAudio = new Audio();
    parentAudio.loop = true;
    parentAudio.preload = "auto";
    parentAudio.addEventListener("play", broadcastParentAudioState);
    parentAudio.addEventListener("pause", broadcastParentAudioState);
    parentAudio.addEventListener("ended", broadcastParentAudioState);
  }
  return parentAudio;
}

export function startParentPreviewAudio(musicSrc: string, sessionId: string) {
  if (typeof window === "undefined" || !musicSrc) {
    return;
  }

  ensureParentBridgeListener();
  activeSessionId = sessionId;
  activeOwnerPath = window.location.pathname;

  const audio = getParentAudio();
  const resolvedSrc = new URL(musicSrc, window.location.href).href;

  audio.pause();
  audio.muted = false;
  audio.loop = true;
  if (audio.src !== resolvedSrc) {
    audio.src = resolvedSrc;
  }
  try {
    audio.currentTime = 0;
  } catch {
    // Ignore seek before metadata ready
  }

  audio
    .play()
    .then(() => {
      if (activeSessionId === sessionId) {
        broadcastParentAudioState();
      }
    })
    .catch(() => {
      if (activeSessionId === sessionId) {
        broadcastParentAudioState();
      }
    });
}

export function bindParentAudioIframe(
  iframe: HTMLIFrameElement | null,
  sessionId: string,
) {
  if (!iframe || typeof window === "undefined") {
    return;
  }

  ensureParentBridgeListener();
  iframe.dataset.audioBridge = "parent";
  iframe.dataset.audioSession = sessionId;
  activeOwnerIframe = iframe;

  if (activeSessionId === sessionId) {
    broadcastParentAudioState();
  }
}

export function toggleParentPreviewAudio(
  sessionId?: string,
  fallbackMusicSrc?: string,
) {
  if (!parentAudio || !activeSessionId) {
    if (sessionId && fallbackMusicSrc) {
      startParentPreviewAudio(fallbackMusicSrc, sessionId);
    }
    return;
  }
  if (sessionId && sessionId !== activeSessionId) {
    if (fallbackMusicSrc) {
      startParentPreviewAudio(fallbackMusicSrc, sessionId);
    }
    return;
  }

  if (parentAudio.paused) {
    parentAudio.muted = false;
    parentAudio
      .play()
      .then(() => broadcastParentAudioState())
      .catch(() => broadcastParentAudioState());
  } else {
    parentAudio.pause();
    broadcastParentAudioState();
  }
}

export function stopParentPreviewAudio(expectedSessionId?: string) {
  if (
    expectedSessionId &&
    activeSessionId &&
    expectedSessionId !== activeSessionId
  ) {
    return;
  }

  activeSessionId = null;
  activeOwnerPath = null;
  activeOwnerIframe = null;

  if (parentAudio) {
    parentAudio.muted = true;
    parentAudio.pause();
    try {
      parentAudio.currentTime = 0;
    } catch {
      // Ignore reset error
    }
    parentAudio.removeAttribute("src");
    parentAudio.load();
  }
}

export function stopParentPreviewAudioIfRouteChanged(pathname: string) {
  if (activeOwnerPath !== null && activeOwnerPath !== pathname) {
    stopParentPreviewAudio();
  }
}

export function stopIframeAudio(
  iframe: HTMLIFrameElement | null,
  options?: StopIframeAudioOptions,
) {
  if (!iframe || typeof window === "undefined") {
    return;
  }

  const iframeSession = iframe.dataset.audioSession;
  if (iframeSession && iframeSession === activeSessionId) {
    stopParentPreviewAudio(iframeSession);
  }

  iframe.dataset.previewActive = "false";

  try {
    iframe.contentWindow?.postMessage(
      { type: IFRAME_AUDIO_STOP_MESSAGE },
      window.location.origin,
    );
  } catch {
    // Ignore cross-origin or detached iframe errors
  }

  try {
    const innerDoc = iframe.contentDocument;
    if (innerDoc) {
      innerDoc.querySelectorAll("audio").forEach((audioEl) => {
        audioEl.muted = true;
        audioEl.pause();
        audioEl.currentTime = 0;
        if (options?.unload) {
          audioEl.removeAttribute("src");
          audioEl.load();
        }
      });
    }
  } catch {
    // Ignore detached iframe document errors
  }

  if (options?.unload) {
    delete iframe.dataset.audioBridge;
    delete iframe.dataset.audioSession;
    if (iframe.getAttribute("src") !== "about:blank") {
      try {
        iframe.src = "about:blank";
      } catch {
        // Ignore detached iframe src errors
      }
    }
  }
}

export function allowIframeAudio(iframe: HTMLIFrameElement | null) {
  if (!iframe || typeof window === "undefined") {
    return;
  }

  iframe.dataset.previewActive = "true";

  if (iframe.getAttribute("src") === "about:blank") {
    return;
  }

  try {
    iframe.contentWindow?.postMessage(
      { type: IFRAME_AUDIO_ALLOW_MESSAGE },
      window.location.origin,
    );
  } catch {
    // Ignore cross-origin or detached iframe errors
  }
}

export function stopAllPreviewIframes(options?: {
  unload?: boolean;
  except?: HTMLIFrameElement | null;
}) {
  if (typeof document === "undefined") {
    return;
  }

  if (!options?.except) {
    stopParentPreviewAudio();
  }

  document
    .querySelectorAll<HTMLIFrameElement>('iframe[data-preview-iframe="true"]')
    .forEach((iframe) => {
      if (options?.except && iframe === options.except) {
        return;
      }
      stopIframeAudio(iframe, { unload: options?.unload });
    });
}
