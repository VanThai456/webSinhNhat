import { Suspense, type ReactNode } from "react";
import { GsapButtonEnhancer } from "../../components/gsap-button-enhancer";
import { PreviewAudioRouteGuard } from "../../components/preview-audio-route-guard";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <PreviewAudioRouteGuard />
      </Suspense>
      <GsapButtonEnhancer />
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}

