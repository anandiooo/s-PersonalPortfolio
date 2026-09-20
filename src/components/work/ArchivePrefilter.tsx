/**
 * Archive pre-filter — SRS R10.4.
 *
 * R10.4 requires a deep link (`/?year=2025&type=ai#archive`) to render correctly
 * on *first paint*. React alone cannot do that on a static route: the server HTML
 * is painted as soon as it parses, and the earliest a client component can
 * narrow the list is its layout effect, which runs after hydration — several
 * hundred milliseconds later on a 4G phone. The visitor sees every entry first,
 * then a jump. That is the requirement failing, not a cosmetic detail.
 *
 * So the first frame is decided by a plain parser-blocking inline script placed
 * immediately before the list: it reads the query string and injects one
 * `display: none` rule. The HTML parser stops at the script, runs it, and only
 * then builds the `<ul>` — so the rule is in the stylesheet before the list
 * exists, and no paint can ever contain an unfiltered row. Only the markup
 * already parsed above it (the site header, the page heading) can paint first,
 * and none of that is filtered.
 *
 * It is deliberately *not* hoisted into `<head>`: React only hoists `<script>`
 * elements that have a `src`, and the parser-blocking guarantee above does not
 * need `<head>` — it needs the script to precede what it hides, which is what
 * rendering it as the first child of `<main>` gives.
 *
 * This is ~450 bytes of inline script and no bundle cost (§30.1). It is exempt
 * from the client-component budget in R25.1 because it is not a component and
 * ships no React.
 *
 * The requirements it has to leave intact:
 *
 *   R7.1   the route stays statically generated — nothing here reads
 *          `searchParams` on the server.
 *   R29.8  with JavaScript off the script never runs, no rule is injected, and
 *          the full archive is readable. Correct degradation for a filter.
 *   R10.3  once hydrated, `WorkArchive` removes the rule and owns visibility, so
 *          a stale rule can never fight a chip press.
 *
 * v3.5 — the archive is behind a `<details>`, so the script has a second job:
 * open it. Without that, every `#archive` link on the site (the Trajectory
 * strip, the 404's Work link, a case study's back link) and every filtered deep
 * link would land on a *closed* summary — the filter would be applied to a list
 * nobody could see, which is R10.4 failing in a new way. The script still runs
 * with JavaScript off, in which case the disclosure is closed by default and the
 * reader opens it with the summary, which is the honest degradation.
 *
 * The open happens on `#archive` as well as on a filter, so an unfiltered jump
 * — `NOW` in the Trajectory strip is the one the site publishes — still arrives
 * at the archive rather than at a control labelled "View all work".
 *
 * v3.6 — the script marks the section as filtered, which is the other half of
 * the same first-paint problem. The archive now lists all fifteen entries even
 * when nothing is filtered (the six the preview draws are in it so a filter can
 * reach them), and it is CSS — not this script — that hides those six while no
 * filter is active. So a deep link has to say "a filter is on" before that CSS
 * is consulted, or the first frame would draw the six twice.
 */

/** Marks the elements the rule targets. Kept here so both files agree. */
export const ARCHIVE_ITEM_ATTR = "data-archive-item";
export const ARCHIVE_COUNT_ATTR = "data-archive-count";
/** v3.6 — the archive entries the preview above already draws. See `globals.css`. */
export const ARCHIVE_PREVIEW_ATTR = "data-archive-preview";
/**
 * v3.6 — set on the work `<section>` while a filter is active. Which of the two
 * lists is the visible one turns on it: unfiltered the section reads as the six
 * plus the remaining nine, filtered it is the archive alone.
 */
export const ARCHIVE_FILTERED_ATTR = "data-filtered";
export const PREFILTER_STYLE_ID = "archive-prefilter";

/** The `<details>` this script may open. Must match `WorkSection`'s id. */
export const ARCHIVE_DISCLOSURE_ID = "archive";

/** The work `<section>` this script marks as filtered. Must match `WorkSection`. */
export const ARCHIVE_SECTION_ATTR = "data-work";

/**
 * Minified by hand rather than by the bundler: an inline script in `<head>` is
 * not a module, so nothing else processes it.
 *
 * `CSS.escape` is used on the query values — they are attacker-controlled (a
 * link can carry anything) and are interpolated into a stylesheet. Escaping is
 * what keeps `?type="]{}html{display:none}` from being a defacement vector.
 *
 * The disclosure is opened before the early return, because an unfiltered
 * `#archive` jump must open it too. `tagName` is checked rather than assumed:
 * `WorkSection` renders a plain `<div id="archive">` in its small-archive
 * branch, and setting `.open` on a div would be a silent no-op that reads like
 * a bug the next time someone looks.
 *
 * v3.6 — a filter also marks the section, so the CSS that decides which of the
 * two lists is visible agrees with the rules injected below on the very first
 * frame. Both halves are needed: without the mark the preview would paint above
 * a filtered archive, and without the rules the archive would paint unfiltered.
 * The walk is `closest` rather than a second `getElementById` because the script
 * already holds the one element it knows is inside that section.
 */
const PREFILTER_SCRIPT = `(function(){try{
var p=new URLSearchParams(location.search),t=p.get("type"),y=p.get("year");
var d=document.getElementById("${ARCHIVE_DISCLOSURE_ID}");
if(d&&d.tagName==="DETAILS"&&(t||y||location.hash==="#${ARCHIVE_DISCLOSURE_ID}"))d.open=true;
if(!t&&!y)return;
var w=d&&d.closest?d.closest("[${ARCHIVE_SECTION_ATTR}]"):null;
if(w)w.setAttribute("${ARCHIVE_FILTERED_ATTR}","");
var e=function(v){return window.CSS&&CSS.escape?CSS.escape(v):v.replace(/[^a-zA-Z0-9_-]/g,"")};
var r="";
if(t)r+='[${ARCHIVE_ITEM_ATTR}]:not([data-type="'+e(t)+'"]){display:none}';
if(y)r+='[${ARCHIVE_ITEM_ATTR}]:not([data-year="'+e(y)+'"]){display:none}';
r+='[${ARCHIVE_COUNT_ATTR}]{visibility:hidden}';
var s=document.createElement("style");s.id="${PREFILTER_STYLE_ID}";s.textContent=r;
document.head.appendChild(s);
}catch(_){}})();`
  .replace(/\n/g, "")
  .trim();

/**
 * Renders the script. `dangerouslySetInnerHTML` is the documented way to emit an
 * inline script from JSX; the content is this module's own constant, with no
 * interpolation from content or user input, so there is nothing to inject.
 *
 * Must be rendered before the list it hides — see the note above. The count is
 * hidden rather than corrected because the script runs before the list exists
 * and so cannot count it; `WorkArchive` reveals the real number on hydration.
 *
 * A filter that matches nothing shows an empty area until hydration puts the
 * R10.5 message there. Accepted: the deep links the site actually publishes come
 * from the Trajectory strip and always match, and the alternative is giving up
 * the first-paint guarantee for every link that does match.
 */
export function ArchivePrefilter() {
  return (
    <script
      id={`${PREFILTER_STYLE_ID}-init`}
      dangerouslySetInnerHTML={{ __html: PREFILTER_SCRIPT }}
    />
  );
}
