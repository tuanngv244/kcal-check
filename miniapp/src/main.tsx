import { createRoot } from "react-dom/client";
import "@fontsource-variable/nunito";
import "@fontsource/baloo-2/800.css";
import "../../client/app/style.css";
import { installMiniApp } from "../../client/lib/platform";
import Home from "../../client/app/page";

// Zalo supplies the HTML shell. Resolve assets relative to the versioned JS
// module in assets/ (src/ in dev), never relative to the WebView's document.
const base = new URL(/* @vite-ignore */ "../", import.meta.url).href.replace(
  /\/$/,
  "",
);
const preview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const root = createRoot(document.getElementById("app")!);

async function start() {
  const sdk = preview ? null : await import("zmp-sdk");
  installMiniApp({
    base,
    get storage() {
      return sdk ? sdk.nativeStorage : localStorage;
    },
    async request(action, fields) {
      if (action === "logout") return new Response("{}");
      const token = await sdk?.getAccessToken();
      if (!token) throw new Error("Open Kalo inside Zalo");
      return fetch("https://ans-game.fun/api/zalo", {
        method: "POST",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ action, ...fields }),
      });
    },
    async share(text) {
      if (!sdk) throw new Error("Open Kalo inside Zalo");
      await sdk.openShareSheet({ type: "text", data: { text } });
    },
  });
  root.render(<Home />);
}
void start().catch(() =>
  root.render(
    <div style={{ padding: 24 }}>
      <h1>Chưa tải được Kalo</h1>
      <button onClick={() => location.reload()}>Thử lại</button>
    </div>,
  ),
);
