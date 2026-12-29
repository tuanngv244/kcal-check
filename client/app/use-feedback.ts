import { asset, miniApp } from "../lib/platform";
import { useEffect, useRef, useState } from "react";
import { crossing } from "../lib/comments";
import type { Entry, Lang } from "../lib/food";
import type { Reaction } from "../lib/scene";

export function useFeedback(l: Lang) {
  const [muted, mute] = useState(false);
  const [reaction, react] = useState<Reaction>({
    serial: 0,
    mood: "pick",
    speaking: false,
  });
  const [speech, say] = useState<ReturnType<typeof crossing>>();
  const dismiss = useRef<number>(undefined);
  const pop = useRef<HTMLAudioElement>(null);
  const voice = useRef<HTMLAudioElement>(null);
  function silence() {
    if (voice.current) {
      voice.current.pause();
      voice.current = null;
    }
  }
  function clear() {
    clearTimeout(dismiss.current);
    silence();
    say(undefined);
    react((r) => ({ ...r, speaking: false }));
  }
  useEffect(() => {
    const clip = new Audio(asset("/audio/pop.mp3"));
    clip.preload = "auto";
    clip.volume = 0.46;
    pop.current = clip;
    return () => {
      clearTimeout(dismiss.current);
      silence();
      clip.pause();
      pop.current = null;
    };
  }, []);
  useEffect(() => {
    clear();
  }, [l]);
  function toggle() {
    if (!muted) {
      pop.current?.pause();
      silence();
      react((r) => ({ ...r, speaking: false }));
    }
    mute(!muted);
  }
  function respond(before: Entry[], after: Entry[], pick: boolean) {
    const line = crossing(before, after);
    if (!muted && pick && pop.current) {
      const clip = pop.current;
      clip.currentTime = 0;
      clip.playbackRate = 0.98 + Math.random() * 0.17;
      void clip.play().catch(() => {});
    }
    if (pick || line)
      react((r) => ({
        ...r,
        serial: r.serial + 1,
        mood: line?.mood ?? "pick",
      }));
    if (!line) return;
    clear();
    say(line);
    dismiss.current = window.setTimeout(clear, 5100);
    if (muted || miniApp) return;
    const clip = new Audio("/audio/voice/" + l + "-" + line.kcal + ".mp3");
    voice.current = clip;
    clip.volume = 0.82;
    clip.onplaying = () => {
      if (voice.current === clip) react((r) => ({ ...r, speaking: true }));
    };
    const finish = () => {
      if (voice.current !== clip) return;
      voice.current = null;
      react((r) => ({ ...r, speaking: false }));
    };
    clip.onended = clip.onerror = finish;
    void clip.play().catch(finish);
  }
  return { muted, mute, toggle, respond, clear, reaction, speech: speech?.[l] };
}
