export const publisherId = "ca-pub-2758602150824394";

// Only include Auto ads on individual articles and food reference pages.
export function AdSense() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
      crossOrigin="anonymous"
    />
  );
}
