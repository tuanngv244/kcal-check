import { campaignLink, type ShareDestination } from "../client/lib/campaign";
const args = process.argv.slice(2);
const usage =
  "npm run campaign -- --source threads|facebook --content mascot_01 [--entry home|wheel] [--campaign kalo_discovery]";
if (args.includes("--help")) {
  console.log(usage);
} else {
  try {
    const values: Record<string, string> = {};
    for (let i = 0; i < args.length; i += 2) {
      const key = args[i];
      if (
        !["--source", "--content", "--entry", "--campaign"].includes(key) ||
        !args[i + 1] ||
        values[key]
      )
        throw Error("Unknown, duplicate or incomplete option");
      values[key] = args[i + 1];
    }
    if (
      !["threads", "facebook"].includes(values["--source"]) ||
      !values["--content"]
    )
      throw Error("Source and content are required");
    console.log(
      campaignLink({
        source: values["--source"] as ShareDestination,
        content: values["--content"],
        campaign: values["--campaign"],
        entry: values["--entry"] as "home" | "wheel" | undefined,
      }),
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Invalid arguments");
    console.error(usage);
    process.exitCode = 1;
  }
}
