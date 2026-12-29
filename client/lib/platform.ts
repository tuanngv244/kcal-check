// Installed only by the separate Mini App entry point, before React mounts.
type MiniApp = {
  base: string;
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  request: (action: string, fields: object) => Promise<Response>;
  share: (text: string) => Promise<void>;
};
export let miniApp: MiniApp | undefined;
export function installMiniApp(platform: MiniApp) {
  miniApp = platform;
}
export function asset(path: string) {
  return miniApp ? miniApp.base + path : path;
}
