import { translator } from "../lib/i18n";
import { useEffect, useState } from "react";
import { track } from "../lib/analytics";
import {
  DownloadSimple,
  Share,
  DotsThreeVertical,
  Copy,
} from "@phosphor-icons/react";
import type { Lang } from "../lib/food";
import { Modal } from "./components";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallKalo({ l }: { l: Lang }) {
  const t = translator(l);
  const title = t("Cài Kalo", "Install Kalo");
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [copied, copy] = useState(false);
  const [prompt, setPrompt] = useState<InstallPrompt>();
  useEffect(() => {
    const mode = matchMedia("(display-mode: standalone)");
    const sync = () =>
      setInstalled(
        mode.matches ||
          Boolean(
            (navigator as Navigator & { standalone?: boolean }).standalone,
          ),
      );
    const ready = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const complete = () => {
      track("pwa_installed");
      setInstalled(true);
      setPrompt(undefined);
      setHelp(false);
    };
    sync();
    mode.addEventListener("change", sync);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", complete);
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator &&
      window.isSecureContext
    ) {
      void navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .catch(() => console.warn("Kalo offline storage unavailable"));
    }
    return () => {
      mode.removeEventListener("change", sync);
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);
  if (installed) return null;
  async function install() {
    track("pwa_install_click", { method: prompt ? "prompt" : "guide" });
    copy(false);
    if (prompt) {
      setPrompt(undefined);
      setHelp(false);
      try {
        await prompt.prompt();
        if ((await prompt.userChoice).outcome === "accepted")
          setInstalled(true);
        return;
      } catch {}
    }
    setHelp(true);
  }
  return (
    <>
      <button
        className="installKalo"
        onClick={install}
        aria-label={title}
        title={title}
      >
        <DownloadSimple weight="bold" />
      </button>
      {help && (
        <Modal title={title} close={() => setHelp(false)} l={l}>
          <div className="installIntro">
            <img width="64" height="64" alt="" src="/icons/kalo-192.png" />
            <p>
              {t(
                "Mở Kalo từ màn hình chính để tính kcal và quay món, kể cả khi mất mạng.",
                "Launch Kalo from your home screen to count calories and spin the wheel, even offline.",
              )}
            </p>
          </div>
          {prompt ? (
            <button className="primary wide" onClick={install}>
              {title}
            </button>
          ) : (
            <>
              <h3>
                <Share /> iPhone · Safari
              </h3>
              <p>
                {t(
                  "Chọn Chia sẻ → Thêm vào Màn hình chính. Bật “Mở dưới dạng ứng dụng web” nếu có, rồi nhấn Thêm.",
                  "Tap Share → Add to Home Screen. Enable “Open as Web App” if shown and tap Add.",
                )}
              </p>
              <h3>
                <DotsThreeVertical weight="bold" /> Android · Chrome
              </h3>
              <p>
                {t(
                  "Mở trình đơn ⋮, chọn Thêm vào màn hình chính hoặc Cài đặt ứng dụng, rồi xác nhận.",
                  "Open the ⋮ menu, select Add to Home screen or Install app, then confirm.",
                )}
              </p>
              <p>
                {t(
                  "Trên máy tính, tìm biểu tượng cài đặt ở thanh địa chỉ của Chrome hoặc Edge.",
                  "On desktop, look for the install icon in the address bar in Chrome or Edge.",
                )}
              </p>
              <p>
                {t(
                  "Đang xem trong Threads, Facebook hoặc Zalo? Nếu không thấy tùy chọn cài, mở liên kết bằng Safari hoặc Chrome.",
                  "In Threads, Facebook or Zalo? If the install option is missing, open the link in Safari or Chrome.",
                )}
              </p>
              <button
                className="primary wide"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(location.origin + "/");
                    track("pwa_link_copy");
                    copy(true);
                  } catch {
                    window.prompt(
                      t("Sao chép liên kết Kalo", "Copy Kalo link"),
                      location.origin + "/",
                    );
                  }
                }}
              >
                <Copy />{" "}
                {copied
                  ? t("Đã sao chép", "Link copied")
                  : t("Sao chép liên kết", "Copy link")}
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
