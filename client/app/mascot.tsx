import { asset } from "../lib/platform";
import { track } from "../lib/analytics";
import { useEffect, useRef, useState } from "react";
import type { Reaction } from "../lib/scene";

export function Mascot({ reaction }: { reaction: Reaction }) {
  const surface = useRef<HTMLCanvasElement>(null);
  const latest = useRef(reaction);
  const [visible, show] = useState(false);
  useEffect(() => {
    latest.current = reaction;
  }, [reaction]);
  useEffect(() => {
    const el = surface.current!;
    let gone = false,
      release: (() => void) | undefined;
    function lost() {
      show(false);
    }
    el.addEventListener("webglcontextlost", lost);
    void import("../lib/scene")
      .then(({ mountKalo }) => {
        if (gone) return;
        release = mountKalo(el, () => latest.current, show);
      })
      .catch(() => {
        if (!gone) show(false);
      });
    return () => {
      gone = true;
      el.removeEventListener("webglcontextlost", lost);
      release?.();
    };
  }, []);
  return (
    <>
      {!visible && (
        <img src={asset("/kalo.webp")} alt="" fetchPriority="high" />
      )}
      <canvas
        className="mascot"
        onClick={() => track("ui_click", { control: "mascot" })}
        ref={surface}
        style={{ visibility: visible ? "visible" : "hidden" }}
      />
    </>
  );
}
