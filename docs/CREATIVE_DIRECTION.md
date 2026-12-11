# Between Places: creative direction and build brief

**For GPT Astra and Claude Opus 5.5.** Make the existing prototype feel like a film the visitor can step into. Do not start over with a portfolio template, and do not build more stops until one journey works at full quality.

## Next pass: surreal and cinematic (owner direction)

**The world can behave impossibly; the camera should behave believably.** Open in **Rabat**, as requested by Taha. Give the 3D opening one memorable action. The prototype already proved that chapters, route switching, and drag-to-orbit can work. It did not yet prove that moving between places feels like a continuous shot. Freeze the chapter count. Do not spend this sprint polishing the same atlas shell.

**Prototype diagnosis (from the saved HTML, not a device performance test):** `navigate()` chooses a general flight overlay for most chapter changes and `finishTransit()` clears its opacity. Teide's `updateClip()` turns on a user-supplied video beyond 65% on the slider, then simultaneously increases opacity and assigns `video.currentTime` across the full clip. Neither path establishes a shared shape, framing, or motion vector. Keep hash navigation, the index, and reduced-motion behavior; replace these two handoffs rather than adding new effects on top of them. Keep the local clip picker only as an internal preview tool. The current offline HTML also embeds the MUN artifact as inline image data. Remove that asset from the public build unless a public-use version is cleared; hiding it in a drawer doesn't protect it.

### The first 15 seconds: Rabat → Atlantic → New York

Proposed signature shot. Build a small street-level stage inspired by **Rabat Agdal**, not an entire city. Use one street edge, one piece of foreground geometry, and a skyline plate or low-poly relief. On activation the camera rises to a deliberately compressed view of the Bouregreg, with **Mohammed VI Tower across the river on the Salé side**, not planted in Agdal ([Commune of Salé reference](https://en.villedesale.ma/?p=3010)). Treat this as a present-day title sequence, not a literal recreation of a childhood street or the city at the time of the trip. Keep the tower a quick silhouette, not a second destination.

- **0–3 s:** Frame an illustrated Agdal street at human height, with the tile underfoot. Focus on one tile with a glint of light. Put the clear button *Take the first flight* beside it. Show *Work* from frame one. The opening must communicate where we are without a paragraph or a forced intro.
- **On click, ~0–0.5 s:** As the camera rises and the skyline opens, the chosen tile lifts and rotates toward the lens. One outline within its pattern resolves into the rounded window shape. The camera moves toward it, not toward a separate transition screen. Let one understandable action set the cut up.
- **~0.5–1.2 s:** Match the tile rim to the plane window rim. Keep the rim in the same part of frame and continue the forward camera motion. The opaque edge masks the background change while the interior reveals the Atlantic. This is the one beat to get right; no uniform opacity crossfade or generic whip zoom.
- **~1.2–2.2 s:** Push through the window to the next chapter. If no suitable skyline footage is cleared, use a clearly illustrated skyline. Keep the movement direction and a single point of visual continuity. Let the title settle after the reveal. Preserve Skip, keyboard activation, and a direct reduced-motion cut.
- On the first review, deliver a six-frame storyboard and a recording of this one interaction at phone and desktop widths. We should recognize the same contour across the cut even with sound off. If the effect disappears when text and audio are muted, rebuild the shot rather than adding more scenes.

**Second signature:** Teide uses the footage-first ridge cut below. The Moroccan tile shows the surreal rule; Teide shows it can land in reality. Reject a first draft where they are just the same animation with different backgrounds. Keep the simple direct Work route separate from the cinematic timing.

## The idea

Taha Hbirri is a Moroccan computer science student and engineer who hikes, runs, travels and films. Visitors follow a continuous line between moments in his life. It starts as a route, becomes a physical object or a piece of a system, then becomes a route again. The line gives the site a recognizable visual language; the places, objects and footage make it Taha's. The moment worth sharing is when the viewer realizes they have moved from a miniature volcano into the actual shot without losing the ridge they were looking at.

One site, one content model, two ways in:

- **Journey** is the cinematic route for friends and curious visitors. Enter in Morocco, choose a clearly marked destination, and discover illustrated scenes anchored by real artifacts. No mandatory driving, scavenger hunt, or “hold to enter.”
- **Work** is a direct, shareable recruiter route. In the first viewport: name, what he builds, selected work and links. Work, About, Contact and the approved public résumé stay reachable immediately across both modes. Keep visible place labels, a map/index and native back navigation. Exploration is optional; the meaning of a project never depends on solving the scene.
- Give chapters and work case studies stable deep links. Shared links open the selected story, not the intro. Respect the repo's hosting constraints; for GitHub Pages use correct project-base asset paths and a route strategy that works on a cold reload without server rewrites.

## Learn from the references without cloning them

- [Because Recollection, by 84.Paris](https://www.84paris.com/en/work/because-recollection): each encounter has its own art direction and a reason to exist. Here, give each chapter one real thing to interact with: a route, placard, camera frame or engineering decision.
- [Bruno Simon](https://bruno-simon.com/): make navigation feel like moving through a place. Keep the sense of spatial discovery, not the obligation to learn controls or hunt for work.
- [Nikolai Savic](https://nikolaisavic.com/): use the editorial technique behind the surprise. Cue a recognizable shape or move, conceal the cut with real motion or a foreground object, then reveal a new context that completes the same action. Do not copy clips, music, branding or specific shots. A fade or generic zoom cannot carry a signature cut.

## First slice: build Teide and one direct Work case study

The two shots above define the polish target. Start from the existing Between Places prototype if it is in the checkout. Preserve its content and useful controls; audit the entry points, route state, camera, media loading and CSS transitions before editing. If GitHub has only this brief, recover the original prototype from Taha's existing Work checkout rather than quietly replacing it. This first slice is two polished scenes, not a reskin of all the stops.

### Shot design: “The ridge becomes real”

1. **Orient.** Open on a stylized Teide relief with a readable silhouette and one route line. A visible *Climb Teide* button provides the main interaction; scrubbing or arrow keys can be an enhancement. Show Tenerife and the chapter label before asking for input.
2. **Commit to a real shot.** Once Taha supplies a cleared clip, choose a 4–8 second usable section with a clean ridge silhouette and predictable camera motion. Work backward from a single frame: record the horizon height, two ridge landmarks, apparent lens and direction of travel. Use the same coordinates on desktop and a deliberate crop on mobile. Do not use unrelated stock terrain or claim illustrative geometry is surveyed.
3. **Carry the motion through.** The virtual camera advances toward the ridge. At the end, match its position in-frame, screen direction and speed to the first live frame. A foreground rock or ridge edge crosses frame to make a short luma/geometry mask plausible. Cut when the screen is partly occluded, then let the live reveal finish the same move. Use a single shared clock, keep the line and chapter controls continuous, and pin the label to the frame until the shot settles.
4. **Land.** Hold long enough to read where we are and why this moment matters. Offer *See the hike*, *Next stop* and *Back to index*. With no cleared footage, land on a clearly labeled illustrative still or 3D view. Ship that honest fallback instead of a dissolving placeholder and don't mark the match cut done.
5. **Graceful failure.** Preload only the likely next asset after the first view is usable. At the transition cue, only play if decoded media is ready. Otherwise show a matched poster immediately, optionally let the viewer play the clip, and do not strand navigation in a loading state. Reduced motion uses a direct stable composition change with the same content and controls. Audio is off until explicitly enabled.

**Review artifact:** A side-by-side contact sheet of outgoing frame, first live frame and composite, annotated with the two anchors and movement direction, plus one short desktop and one phone-width capture. Check the cut at normal speed and frame by frame. For the preview, use an explicit poster/clip state; don't add fake camera shake, a long full-screen fade or a spinner to hide a mismatch.

### Work case study: “When the agent should stop”

Use LangDec's synthetic hackathon scenario, with public-facing details cleared first. Give visitors two reporting windows that do not match. Put a small comparison UI in front of them: *Compare as-is* visibly refuses the invalid comparison; *Align the periods* explains what would make it valid or what data is missing. In the surrounding copy, show the problem, Taha's contribution, and what the verifier checks. No generic skill badges, invented performance metrics or real company data. Make the same point in plain text without loading a model or animation.

## Chapter backlog after the slice passes

| Place / chapter | What the visitor can do | What needs verification or clearance |
| --- | --- | --- |
| Rabat / origins | Start at street level in an Agdal-inspired scene, then reveal the skyline before the flight | Rabat and Agdal are the chosen visual references. Ask for a specific memory only if needed for story copy; no invented home or public home coordinates. |
| New York → New Haven / MUN | An Atlantic arc becomes the edge of a delegate placard; turn it over to reveal a memory | Verify event, dates and role before writing copy. Use only cleared photos or a redacted artifact; no unapproved certificate, names or faces. |
| Bremen / Constructor University | The route becomes a packet path; follow one hop to an explanation of what Taha taught or built | Say final-year CS student until graduation is confirmed; check TA dates and public wording. |
| France / Lille chapter | Show one tangible object that brings the visit or internship to life | Confirm place, dates and story rather than treating Lille and other stops as interchangeable. |
| Tenerife / Teide | Scrub the ascent and enter the actual video | One cleared original clip, optional route overlay rounded to public trail points, and Taha's own line about the ascent. |
| Bremen / Acronis and Insytes | Show a provisioning before/after, or a tool-integration path | Verify attribution and clearance for specific numbers, screenshots or employer details. Use synthetic diagrams and no internal endpoints, code, client data or credentials. |
| Other travels and running | Add an optional postcard or route where there's a story, not a filler pin | Curate Amsterdam, Italy and a race chapter after the core experience works. Use only publishable crops and confirmed details. |

Choose a thematic route if it reads better. Don't label it chronological until dates are verified. No software rendering as if footage exists, no generated replacements for real milestones and no unnecessary avatar: start with a small hiker silhouette, and only add a likeness if it improves the cut and Taha approves it.

## Build and review contract

1. **Audit first.** Show the existing paths and what can be reused. Produce a six-frame storyboard before implementing the transition. Pick one spatial scene stack; favor the existing renderer and native UI over two competing animation systems. Drive camera, overlay and handoff from the same progress value. Support interruption, reverse, and clean teardown.
2. **Build the smallest shareable version.** Keep main navigation and recruiter content as real HTML. Lazy-load 3D and video separately, pause rendering offscreen or in hidden tabs, use local posters, and avoid sending the original camera file as the web payload. Keep only the active scene and the next likely scene warm. Use no GPU-only feature for core navigation.
3. **Test against user actions, not screenshots alone.** At 360–390 px and desktop width: open Journey, jump to Teide, enter and exit the scene, change route mid-transition, reload the deep link, open Work directly and reach the case study without a tour. At keyboard-only and reduced motion, check focus order, visible focus, and equivalent controls. Check touch without hijacking vertical scroll, throttled loading with a missing clip, unavailable WebGL, and no new console errors. Measure the first route: aim for a responsive shell before loading chapter media, no multiple large video downloads, and a steady cut on a real mid-range phone. Record observed timings and device instead of inventing a passing result.
4. **Keep the repo and deploy safe.** Use a review branch for site code. Never publish raw media, private repos, private CVs/contact details, academic records, Drive or email contents, unapproved faces, full GPS tracks, or EXIF location data. Use a media manifest with chapter, approved derivative, file license/consent, and crop notes; keep sensitive provenance outside the public repo. Do not put draft assets in Git history or assume a hidden page makes them private.
5. **Divide the work.** Have Astra implement one vertical slice and document controls, asset states and tests. Have Claude Opus 5.5 independently review the shot, content hierarchy, and phone interaction: where was motion discontinuous, where did the story become hard to find, and what would make someone share this? Then swap roles for the polish pass. Avoid two agents rewriting the same files at once. The handoff should list files changed, links/routes tested, what is still illustrative and the single next asset needed.

**Next request to Taha:** One Teide drone clip, preferably a clean approach or reveal with an obvious ridge and 2–3 seconds of steady motion. Ask for the rough timestamp and whether the chosen excerpt is cleared for public use. The original prompt can refine the brief, but the prototype can proceed with the shot storyboard and honest fallback now.
