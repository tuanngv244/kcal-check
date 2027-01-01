// KALO is injected by scripts/build-pwa.mjs.
const shellKey = "kalo-shell-" + KALO.buildId;
const mediaKey = "kalo-media-" + KALO.mediaId;
const mediaPaths = new Set(KALO.media.map(([path]) => path));
const shellPaths = new Set(KALO.shell);

async function installMedia() {
  const cache = await caches.open(mediaKey);
  const pack = "/_next/static/kalo-" + KALO.mediaId + ".bin";
  if (await cache.match(pack)) return;
  const response = await fetch(pack, { credentials: "omit" });
  if (!response.ok) throw Error("Kalo media unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== KALO.media.reduce((n, [, size]) => n + size, 0))
    throw Error("Incomplete Kalo media");
  let offset = 0;
  for (const [path, size] of KALO.media) {
    const body = bytes.subarray(offset, offset + size);
    offset += size;
    await cache.put(
      path,
      new Response(body, {
        headers: {
          "Content-Type": path.endsWith(".mp3") ? "audio/mpeg" : "image/webp",
          "Content-Length": String(size),
        },
      }),
    );
  }
  // Write the completion marker only after the last file has been stored.
  await cache.put(pack, new Response("ready"));
}
self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .open(shellKey)
        .then((cache) =>
          cache.addAll(
            KALO.shell.map(
              (path) =>
                new Request(path, { cache: "reload", credentials: "omit" }),
            ),
          ),
        ),
      installMedia(),
    ]),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (
          /^kalo-(shell|media)-/.test(key) &&
          key !== shellKey &&
          key !== mediaKey
        )
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "KALO_MEAL_REMINDER") return;
  event.waitUntil(
    self.registration.showNotification(event.data.title || "Kalo", {
      body: event.data.body || "Tới giờ ăn rồi đó!",
      tag: event.data.tag || "kalo-meal-reminder",
      icon: "/icons/kalo-192.png",
      badge: "/icons/kalo-192.png",
      data: { url: "/?open=calendar" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => "focus" in client);
      if (existing) {
        existing.focus();
        existing.navigate(event.notification.data?.url || "/");
        return;
      }
      return self.clients.openWindow(event.notification.data?.url || "/");
    }),
  );
});

// Safari requests MP3 byte ranges even for short effects.
async function audioRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const audio = await response.blob();
  const size = audio.size;
  const start = match[1]
    ? Number(match[1])
    : Math.max(0, size - Number(match[2]));
  const end =
    match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + size },
    });
  return new Response(audio.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": "audio/mpeg",
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1),
    },
  });
}

async function home(request) {
  try {
    const online = await fetch(request);
    if (online.status < 500) return online;
  } catch {}
  return (
    (await caches.match("/", { cacheName: shellKey, ignoreVary: true })) ||
    Response.error()
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (path === "/") {
    if (request.mode === "navigate") event.respondWith(home(request));
    return;
  }
  // No API responses, auth, RSC requests or arbitrary pages in Cache Storage.
  const media = mediaPaths.has(path);
  if (!media && !shellPaths.has(path)) return;
  event.respondWith(
    (async () => {
      const hit = await caches.match(path, {
        cacheName: media ? mediaKey : shellKey,
        ignoreVary: true,
      });
      if (!hit) return fetch(request);
      const range = request.headers.get("Range");
      return range && path.endsWith(".mp3") ? audioRange(hit, range) : hit;
    })(),
  );
});
