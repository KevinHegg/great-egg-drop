/**
 * Sharing: the game's link is handed to the phone's share sheet, and that is all. What the
 * friend sees is drawn by their own messages from the page at the link: its card (a still in
 * `og:image`, a few seconds of film in `og:video`) with its name and address under it. See
 * `share-link.ts` for why it is a link alone, and `share-build.ts` for the cards.
 */
import { shareUrl } from "./share-link";

/** The game's address, whole. */
export const gameUrl = (): string => `${location.origin}${import.meta.env.BASE_URL}`;

/**
 * How a share ended: sent on its way; called off by the player; or, where there is no share
 * sheet or it would not open, the link put on the clipboard to be pasted.
 */
export type Shared = "shared" | "cancelled" | "copied" | "failed";

/** Share the game; or, with a score, the challenge to beat it. It has to be called from a tap. */
export async function share(score?: number): Promise<Shared> {
  const url = shareUrl(gameUrl(), score);
  if (typeof navigator.share === "function") {
    try {
      // The link and nothing with it: words beside it are sent as a message of their own.
      await navigator.share({ url });
      return "shared";
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}
