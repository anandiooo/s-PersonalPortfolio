import fs from "node:fs";

const content = fs.readFileSync("docs/portfolio-srs-v2.0.md", "utf8");

const old = ` 7. Site Map & Routes
   / Home \u2014 every section, in page order
   #home #work #trajectory #about (addressable sections of /)
   /work All work \u2014 full page on a direct visit or reload; a modal over / when opened from /
   /work/[slug] Case study \u2014 full page on a direct visit or reload; a modal over / when opened from /
   /cv.pdf Static file
   /404 Not found
   /maintenance Paused site (see docs/status.md D8)
   /sitemap.xml Generated
   /robots.txt Generated
   /og/[slug] Generated OG image (build time)
   Removed relative to earlier drafts: /projects, /experiences, /activities, /timeline, /writing.
   Removed in v3.0: /work, /about \u2014 both 301 to /#work and /#about.
   Removed in v3.4: /photography \u2014 308 to /#about.
   Restored in v3.8: /work \u2014 un-retired, redirect deleted (\u00a710, R10.1).`;

const newText = ` 7. Site Map & Routes
   / Home \u2014 Hero, Work (3 latest + expandable full list), Photography, About, Contact
   #home #work #trajectory #about (addressable sections of /)
   /work/[slug] Case study \u2014 full page on direct visit, modal over / when opened from home (intercepting route)
   /cv.pdf Static file
   /404 Not found (handler, not a route)
   /maintenance Paused site (see docs/status.md D8)
   /sitemap.xml Generated
   /robots.txt Generated
   /og/[...slug] Generated OG image (build time)
   Removed relative to earlier drafts: /projects, /experiences, /activities, /timeline, /writing.
   Removed in v3.0: /work, /about \u2014 both 301 to /#work and /#about.
   Removed in v3.4: /photography \u2014 308 to /#about.
   Restored in v3.8: /work \u2014 un-retired, redirect deleted (\u00a710, R10.1).
   Routing cleanup: /work removed again \u2014 301 to /#work. \`/work/[slug]\` stays real pages with intercepting-route overlay over \`/\`.`;

if (content.includes(old)) {
  fs.writeFileSync("docs/portfolio-srs-v2.0.md", content.replace(old, newText));
  console.log("Done");
} else {
  console.log("Not found - trying alternative...");
  // Try with regular dashes
  const old2 = old.replace(/\u2014/g, "--");
  if (content.includes(old2)) {
    fs.writeFileSync(
      "docs/portfolio-srs-v2.0.md",
      content.replace(old2, newText),
    );
    console.log("Done with --");
  } else {
    console.log("Still not found");
  }
}
