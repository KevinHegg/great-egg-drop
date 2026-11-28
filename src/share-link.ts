/**
 * What is shared is a link, and nothing else: a phone's messages show a link as one card, with
 * the page's own picture in it and its name and address underneath, and that card is the share
 * card. A picture sent beside a link is a second card, and words a third.
 *
 * A challenge has to say what there is to beat, and a card under a link can say only what the
 * page at that link says of itself. So there is a page for every score a run could end on,
 * `beat/3325/` and the like, made when the game is built (`scripts/beat-pages.ts`): each is the
 * game itself, with the score in its name. A score there is no page for goes on the end of the
 * game's own address instead, as `?beat=`, and is shown the game's own card.
 */

/** The scores there are pages for: every twenty-fifth up to the top one, since a bale is twenty-five. */
export const BEAT = { step: 25, top: 6000 };

/** The page for a score, from the game's own folder; or nothing, for a score that has none. */
export function beatPage(score: number): string | null {
  return Number.isInteger(score) && score >= BEAT.step && score <= BEAT.top && score % BEAT.step === 0 ? `beat/${score}/` : null;
}

/** What a challenge's page is called: it is what is written under its card. */
export const beatTitle = (score: number): string => `Beat ${score.toLocaleString("en")} on the Great Egg Run`;

/** The score a page's own address asks to have beaten, if it is one of those pages. */
export function beatFrom(path: string): number | null {
  const found = /\/beat\/(\d{1,6})\/?$/.exec(path);
  return found ? Number(found[1]) : null;
}

/** The link to share: the game's address, which ends in a slash; or the way to a score to beat. */
export function shareUrl(base: string, score?: number): string {
  if (score === undefined) return base;
  const page = beatPage(score);
  return page ? `${base}${page}` : `${base}?beat=${score}`;
}
