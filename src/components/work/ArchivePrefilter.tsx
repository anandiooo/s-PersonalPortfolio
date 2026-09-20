/**
 * Archive pre-filter — SRS R10.4.
 *
 * R10.4 requires a deep link (`/work?year=2025&type=ai`) to render correctly on
 * *first paint*. React alone cannot do that on a static route: the server HTML is
 * painted as soon as it parses, and the earliest a client component can narrow
 * the list is its layout effect, which runs after hydration — several hundred
 * milliseconds later on a 4G phone. The visitor sees every entry first, then a
 * jump. That is the requirement failing, not a cosmetic detail.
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
 * rendering it as the first child of the archive block gives.
 *
 * This is ~250 bytes of inline script and no bundle cost (§30.1). It is exempt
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
 *          a stale rule can never fight a select press.
 *
 * ---------------------------------------------------------------------------
 * v3.8 — this component does much less than it did, because the archive moved
 * out of `/` and into a route of its own (`/work`).
 *
 * v3.5–v3.7 had it doing two more jobs, both of which existed only because the
 * archive sat behind a `<details>` inside the work section: opening that
 * disclosure (or every `#archive` link and every filtered deep link would have
 * landed on a collapsed summary), and marking the section filtered so the CSS
 * that chose between the preview and the archive agreed with the rules injected
 * below on the very first frame.
 *
 * There is no disclosure and no second list now. The archive is a route, so
 * arriving at it *is* arriving at the list, and there is nothing to open or to
 * hide from. What is left is the job in the paragraph above, which is the one it
 * was written for.
 * ---------------------------------------------------------------------------
 */

/** Marks the elements the rule targets. Kept here so both files agree. */
export const ARCHIVE_ITEM_ATTR = "data-archive-item";
export const ARCHIVE_COUNT_ATTR = "data-archive-count";
export const PREFILTER_STYLE_ID = "archive-prefilter";

/**
 * Minified by hand rather than by the bundler: an inline script is not a module,
 * so nothing else processes it.
 *
 * `CSS.escape` is used on the query values — they are attacker-controlled (a
 * link can carry anything) and are interpolated into a stylesheet. Escaping is
 * what keeps `?type="]{}html{display:none}` from being a defacement vector.
 * `check-prefilter.mjs` runs that exact string against this script.
 */
const PREFILTER_SCRIPT = `(function(){try{
var p=new URLSearchParams(location.search),t=p.get("type"),y=p.get("year");
if(!t&&!y)return;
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
