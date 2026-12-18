"use client";

import gsap from "gsap";
import { useEffect } from "react";

const MAX_MAGNETIC_X = 5;
const MAX_MAGNETIC_Y = 3.5;

/**
 * Attaches tactile GSAP spring hover, subtle magnetic pull (desktop mouse),
 * touch tap spring + luminous sheen burst (mobile & desktop), and directional
 * arrow/icon motion to any element marked with `[data-gsap-btn]`.
 */
export function GsapButtonEnhancer() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) {
      return;
    }

    const hoverMedia = window.matchMedia("(hover: hover) and (pointer: fine)");
    const canHoverMouse = () => hoverMedia.matches;

    let hoveredButton: HTMLElement | null = null;
    let hoveredRect: DOMRect | null = null;
    let activeButton: HTMLElement | null = null;
    let moveListening = false;
    const activeTimers = new Set<number>();
    const sheenTimers = new WeakMap<HTMLElement, number>();
    const touchResetTimers = new WeakMap<HTMLElement, number>();

    const trackTimeout = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        activeTimers.delete(id);
        fn();
      }, ms);
      activeTimers.add(id);
      return id;
    };

    const clearTrackedTimeout = (id: number | undefined) => {
      if (id === undefined) return;
      window.clearTimeout(id);
      activeTimers.delete(id);
    };

    const getChildTargets = (button: HTMLElement) => ({
      arrowsLeft: button.querySelectorAll<HTMLElement>("[data-gsap-arrow-left]"),
      arrowsRight: button.querySelectorAll<HTMLElement>("[data-gsap-arrow]"),
      icons: button.querySelectorAll<HTMLElement>("[data-gsap-icon]"),
      pluses: button.querySelectorAll<HTMLElement>("[data-gsap-plus]"),
    });

    const triggerSheen = (button: HTMLElement) => {
      clearTrackedTimeout(sheenTimers.get(button));

      button.classList.remove("gsap-sheen-active");
      window.requestAnimationFrame(() => {
        if (!button.isConnected) return;
        button.classList.add("gsap-sheen-active");
      });

      const timer = trackTimeout(() => {
        button.classList.remove("gsap-sheen-active");
        sheenTimers.delete(button);
      }, 700);
      sheenTimers.set(button, timer);
    };

    const animateChildrenActive = (button: HTMLElement) => {
      const { arrowsLeft, arrowsRight, icons, pluses } = getChildTargets(button);

      if (arrowsRight.length > 0) {
        gsap.to(arrowsRight, {
          duration: 0.28,
          ease: "back.out(2)",
          overwrite: "auto",
          x: 4,
        });
      }

      if (arrowsLeft.length > 0) {
        gsap.to(arrowsLeft, {
          duration: 0.28,
          ease: "back.out(2)",
          overwrite: "auto",
          x: -4,
        });
      }

      if (pluses.length > 0) {
        gsap.to(pluses, {
          duration: 0.34,
          ease: "back.out(2)",
          overwrite: "auto",
          rotation: 90,
          scale: 1.08,
        });
      }

      if (icons.length > 0) {
        gsap.to(icons, {
          duration: 0.32,
          ease: "back.out(2)",
          overwrite: "auto",
          rotation: -8,
          scale: 1.12,
        });
      }
    };

    const resetChildren = (button: HTMLElement) => {
      const { arrowsLeft, arrowsRight, icons, pluses } = getChildTargets(button);

      if (arrowsRight.length > 0) {
        gsap.to(arrowsRight, {
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
          x: 0,
        });
      }

      if (arrowsLeft.length > 0) {
        gsap.to(arrowsLeft, {
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
          x: 0,
        });
      }

      if (pluses.length > 0) {
        gsap.to(pluses, {
          duration: 0.36,
          ease: "back.out(1.7)",
          overwrite: "auto",
          rotation: 0,
          scale: 1,
        });
      }

      if (icons.length > 0) {
        gsap.to(icons, {
          duration: 0.34,
          ease: "back.out(1.7)",
          overwrite: "auto",
          rotation: 0,
          scale: 1,
        });
      }
    };

    const resetButton = (button: HTMLElement) => {
      gsap.to(button, {
        duration: 0.48,
        ease: "elastic.out(1, 0.48)",
        overwrite: "auto",
        scale: 1,
        x: 0,
        y: 0,
      });
      resetChildren(button);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        !hoveredButton ||
        !hoveredRect ||
        event.pointerType !== "mouse" ||
        !canHoverMouse() ||
        hoveredButton.dataset.gsapBtn === "no-magnet"
      ) {
        return;
      }

      const isDisabled =
        hoveredButton instanceof HTMLButtonElement && hoveredButton.disabled;
      if (isDisabled || hoveredRect.width === 0 || hoveredRect.height === 0) {
        return;
      }

      const relX = (event.clientX - hoveredRect.left) / hoveredRect.width - 0.5;
      const relY = (event.clientY - hoveredRect.top) / hoveredRect.height - 0.5;

      gsap.to(hoveredButton, {
        duration: 0.24,
        ease: "power2.out",
        overwrite: "auto",
        x: relX * MAX_MAGNETIC_X * 2,
        y: -2 + relY * MAX_MAGNETIC_Y * 2,
      });
    };

    const setMoveListener = (enabled: boolean) => {
      if (enabled && !moveListening) {
        document.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });
        moveListening = true;
      } else if (!enabled && moveListening) {
        document.removeEventListener("pointermove", handlePointerMove);
        moveListening = false;
      }
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !canHoverMouse()) {
        return;
      }

      const target = event.target as Element | null;
      const button = target?.closest<HTMLElement>("[data-gsap-btn]");
      if (!button || button === hoveredButton) {
        return;
      }

      const related = event.relatedTarget as Node | null;
      if (related && button.contains(related)) {
        return;
      }

      if (hoveredButton) {
        resetButton(hoveredButton);
      }

      hoveredButton = button;
      const isDisabled =
        button instanceof HTMLButtonElement && button.disabled;
      if (isDisabled) {
        hoveredRect = null;
        setMoveListener(false);
        return;
      }

      hoveredRect = button.getBoundingClientRect();
      setMoveListener(button.dataset.gsapBtn !== "no-magnet");

      const isSubtle = button.dataset.gsapBtn === "subtle";

      gsap.to(button, {
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
        scale: isSubtle ? 1.02 : 1.03,
        y: -2,
      });
      animateChildrenActive(button);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!hoveredButton) {
        return;
      }

      const related = event.relatedTarget as Node | null;
      if (related && hoveredButton.contains(related)) {
        return;
      }

      resetButton(hoveredButton);
      hoveredButton = null;
      hoveredRect = null;
      setMoveListener(false);
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const button = target?.closest<HTMLElement>("[data-gsap-btn]");
      if (!button) {
        return;
      }

      if (button instanceof HTMLButtonElement && button.disabled) {
        return;
      }

      clearTrackedTimeout(touchResetTimers.get(button));
      touchResetTimers.delete(button);

      activeButton = button;
      gsap.to(button, {
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
        scale: 0.94,
        y: 1.5,
      });

      // On touch devices, trigger directional arrow/icon + sheen feedback on tap
      if (event.pointerType !== "mouse" || !canHoverMouse()) {
        animateChildrenActive(button);
        triggerSheen(button);
      }
    };

    const releaseActive = (event: PointerEvent) => {
      if (!activeButton) {
        return;
      }

      const button = activeButton;
      activeButton = null;
      const isMouseHover =
        event.pointerType === "mouse" &&
        button === hoveredButton &&
        canHoverMouse();

      if (isMouseHover) {
        gsap.to(button, {
          duration: 0.42,
          ease: "back.out(2.4)",
          overwrite: "auto",
          scale: 1.03,
          y: -2,
        });
        return;
      }

      // Celebratory spring bounce on mobile touch release before settling to 1
      gsap.fromTo(
        button,
        { scale: 0.94, y: 1.5 },
        {
          duration: 0.46,
          ease: "elastic.out(1.05, 0.42)",
          overwrite: "auto",
          scale: 1,
          y: 0,
        },
      );

      const timer = trackTimeout(() => {
        resetChildren(button);
        touchResetTimers.delete(button);
      }, 220);
      touchResetTimers.set(button, timer);
    };

    document.addEventListener("pointerover", handlePointerOver, {
      passive: true,
    });
    document.addEventListener("pointerout", handlePointerOut, {
      passive: true,
    });
    document.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    document.addEventListener("pointerup", releaseActive, { passive: true });
    document.addEventListener("pointercancel", releaseActive, {
      passive: true,
    });

    return () => {
      document.removeEventListener("pointerover", handlePointerOver);
      setMoveListener(false);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerup", releaseActive);
      document.removeEventListener("pointercancel", releaseActive);

      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers.clear();

      if (hoveredButton) {
        gsap.killTweensOf(hoveredButton);
      }
      if (activeButton) {
        gsap.killTweensOf(activeButton);
      }
    };
  }, []);

  return null;
}
