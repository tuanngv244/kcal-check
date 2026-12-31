export type ShareDestination = "threads" | "facebook" | "share";
export type ShareContent = "meal" | "wheel";

// Share the public tool, never an account, meal payload or an incoming URL.
export function campaignLink({
  source,
  content,
  campaign = "kalo_discovery",
  entry = "home",
}: {
  source: ShareDestination;
  content: string;
  campaign?: string;
  entry?: "home" | "wheel";
}) {
  if (!["threads", "facebook", "share"].includes(source))
    throw new Error("Unknown source");
  if (!["home", "wheel"].includes(entry)) throw new Error("Unknown entry");
  if (
    ![content, campaign].every((value) =>
      /^[a-z0-9][a-z0-9_-]{0,63}$/.test(value),
    )
  )
    throw new Error(
      "Use 1–64 lowercase letters, digits, underscores or hyphens",
    );
  const url = new URL("https://ans-game.fun/");
  if (entry === "wheel") url.searchParams.set("open", "wheel");
  url.searchParams.set("utm_source", source);
  url.searchParams.set(
    "utm_medium",
    source === "share" ? "referral" : "social",
  );
  url.searchParams.set("utm_campaign", campaign);
  url.searchParams.set("utm_content", content);
  return url.href;
}

export const userShareLink = (
  source: ShareDestination,
  content: ShareContent,
) =>
  campaignLink({
    source,
    content,
    campaign: "kalo_user_share",
    entry: content === "wheel" ? "wheel" : "home",
  });
