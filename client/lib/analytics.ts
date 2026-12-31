import { miniApp } from "./platform";
import type { cats } from "../app/components";
import type { Lang } from "./food";

type Control =
  | "brand"
  | "calculator"
  | "saved"
  | "calendar"
  | "account"
  | "privacy"
  | "plate"
  | "save_meal"
  | "share_meal"
  | "show_more"
  | "mascot"
  | "wheel_open"
  | "wheel_customize"
  | "food_details"
  | "clear_search";

// Keep event payloads closed. Never forward form values, DOM text or meal data.
type Interaction =
  | [
      "share_link_copy",
      { destination: "threads" | "facebook"; content_type: "meal" | "wheel" },
    ]
  | [
      "share_handoff",
      { method: "files" | "link"; content_type: "meal" | "wheel" },
    ]
  | ["calculator_use", { calculator: import("./nutrition-tools").ToolName }]
  | ["ui_click", { control: Control }]
  | ["category_select", { category: (typeof cats)[number][0] }]
  | ["food_search", { has_results: "yes" | "no" }]
  | ["food_info", { entry_point: "card" | "plate" }]
  | ["food_add", { entry_point: "card" | "detail" | "wheel" | "seo" }]
  | ["favorite_change", { action: "add" | "remove" }]
  | ["portion_change", { action: "increase" | "decrease" | "manual" | "unit" }]
  | ["sound_toggle", { sound_state: "on" | "off" }]
  | ["language_change", { ui_language: Lang }]
  | ["wheel_spin" | "wheel_config", { wheel_mode: "daily" | "custom" }]
  | ["login" | "sign_up", { method: "email" }]
  | ["meal_save", { scheduled: "yes" | "no" }]
  | ["meal_completion", { action: "complete" | "undo" }]
  | ["pwa_install_click", { method: "prompt" | "guide" }]
  | [
      | "food_remove"
      | "plate_clear"
      | "logout"
      | "meal_remove"
      | "meal_reuse"
      | "meal_image_download"
      | "wheel_image_download"
      | "pwa_installed"
      | "pwa_link_copy",
    ];

export function track(...[name, params]: Interaction) {
  if (miniApp || typeof window === "undefined" || !navigator.onLine) return;
  const web = window as Window & {
    gtag?: (
      command: "event",
      event: string,
      data: Record<string, string>,
    ) => void;
  };
  try {
    web.gtag?.("event", name, params ?? {});
  } catch {
    // A blocked or broken tag must never interrupt the user's action.
  }
}

export function trackClick(control: Control, run: () => void) {
  return () => {
    track("ui_click", { control });
    run();
  };
}
