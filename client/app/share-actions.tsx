"use client";

import { useEffect, useState } from "react";
import { Copy, DownloadSimple, ShareNetwork } from "@phosphor-icons/react";
import { type Entry, type Lang, display, total } from "../lib/food";
import { translator } from "../lib/i18n";
import { createShareImage, downloadImage } from "../lib/share";
import { userShareLink, type ShareContent } from "../lib/campaign";
import { track } from "../lib/analytics";

export default function ShareActions({
  items,
  l,
  kind = "meal",
}: {
  items: Entry[];
  l: Lang;
  kind?: ShareContent;
}) {
  const t = translator(l);
  const snapshot = JSON.stringify({ items, l, kind });
  const [image, setImage] = useState<{
    snapshot: string;
    url: string;
    file: File;
  }>();
  const [imageFailed, failImage] = useState(false);
  const [native, setNative] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [manual, setManual] = useState("");
  const ready = image?.snapshot === snapshot ? image : undefined;
  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    setNative(typeof navigator.share === "function");
    failImage(false);
    setMessage("");
    setManual("");
    const value = JSON.parse(snapshot) as {
      items: Entry[];
      l: Lang;
      kind: ShareContent;
    };
    void createShareImage(value.items, value.l, value.kind)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setImage({
          snapshot,
          url,
          file: new File([blob], "Kalo.png", { type: "image/png" }),
        });
      })
      .catch(() => {
        if (!cancelled) failImage(true);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [snapshot]);

  const caption =
    kind === "wheel"
      ? t(
          "Kalo đã chọn món cho mình. Đến lượt bạn quay thử!",
          "Kalo picked my food. Your turn to spin!",
        )
      : t("Bữa ăn của mình trên Kalo: ", "My meal on Kalo: ") +
        display(total(items)) +
        t(
          " kcal theo khẩu phần tham khảo. Thử tính bữa của bạn nhé!",
          " kcal for the estimated portion. Try your own meal!",
        );

  async function copy(destination: "threads" | "facebook") {
    const text = caption + "\n" + userShareLink(destination, kind);
    setManual("");
    setMessage("");
    try {
      await navigator.clipboard.writeText(text);
      track("share_link_copy", { destination, content_type: kind });
      setMessage(
        t(
          "Đã sao chép lời nhắn và link. Dán vào bài đăng, rồi đính kèm ảnh nếu muốn.",
          "Caption and link copied. Paste into your post and attach the image if you like.",
        ),
      );
    } catch {
      setManual(text);
      setMessage(
        t(
          "Chạm vào ô bên dưới để chọn và sao chép nội dung.",
          "Tap the box below to select and copy the text.",
        ),
      );
    }
  }

  async function share() {
    setBusy(true);
    setMessage("");
    try {
      const files = ready && navigator.canShare?.({ files: [ready.file] });
      // Call directly from the click; all asynchronous image work is already done.
      await navigator.share({
        title: "Kalo",
        text: caption,
        url: userShareLink("share", kind),
        ...(files ? { files: [ready!.file] } : {}),
      });
      track("share_handoff", {
        method: files ? "files" : "link",
        content_type: kind,
      });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        setMessage(
          t(
            "Thiết bị chưa chia sẻ được. Bạn có thể tải ảnh hoặc sao chép nội dung bên dưới.",
            "Sharing is unavailable. Download the image or copy the text below.",
          ),
        );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shareActions">
      {ready ? (
        <img
          className="sharePreview"
          src={ready.url}
          alt={t(
            "Ảnh bữa ăn sắp chia sẻ",
            "Preview of the food image to share",
          )}
        />
      ) : (
        <p className="shareImageStatus" role="status">
          {imageFailed
            ? t(
                "Chưa tạo được ảnh. Bạn vẫn có thể sao chép link để chia sẻ.",
                "Image unavailable. You can still copy a link to share.",
              )
            : t("Đang chuẩn bị ảnh…", "Preparing image…")}
        </p>
      )}
      {native && (
        <button
          className="primary wide"
          disabled={busy || (!ready && !imageFailed)}
          onClick={share}
        >
          <ShareNetwork />
          {t("Chia sẻ qua thiết bị", "Share with your device")}
        </button>
      )}
      <button
        className={native ? "shareDownload wide" : "primary wide"}
        disabled={!ready || busy}
        onClick={() => {
          if (ready) {
            downloadImage(ready.file);
            track(
              kind === "meal" ? "meal_image_download" : "wheel_image_download",
            );
          }
        }}
      >
        <DownloadSimple />
        {t("Tải ảnh để chia sẻ", "Download share image")}
      </button>
      <p className="shareCaptionHint">
        {t(
          "Sao chép lời nhắn kèm link để đăng lên",
          "Copy a caption and link for",
        )}
      </p>
      <div className="shareChannels">
        <button disabled={busy} onClick={() => copy("threads")}>
          <Copy />
          {t("Sao chép cho Threads", "Copy for Threads")}
        </button>
        <button disabled={busy} onClick={() => copy("facebook")}>
          <Copy />
          {t("Sao chép cho Facebook", "Copy for Facebook")}
        </button>
      </div>
      <p role="status" className="shareFeedback">
        {message}
      </p>
      {manual && (
        <textarea
          aria-label={t("Nội dung để sao chép", "Text to copy")}
          readOnly
          value={manual}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
