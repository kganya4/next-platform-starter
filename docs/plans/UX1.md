# UX1: polish pass on the property viewer

Founder's brief (Dec 17): the explorer works but feels clunky. Make it a calm, guided tour that moves
a visitor toward **book a tour → apply → sign the lease**. Feel and flow, not new features.
Target: `reference/property-viewer.html` (The Linden), the page the founder reviews. The web app's
shopper page (`/p/<slug>`) has real tour slots but no 3D yet; it takes the same patterns when the 3D
moves into the app.

Sections 1 and 2 first, with screenshots, then a check-in before 3–5.

## Audit (before)

Inventory at 1440 px and 390 px (screenshots `before-*` in the session):

- **Intro:** three buttons (Step inside, Book a tour, Explore the property).
- **Viewer header:** place, title, subtitle, price, Book a tour.
- **View tabs:** Property · Floor plan · 3D · Walk through, plus Ground/Upper and 360° photo/Live 3D
  inside some of them.
- **Home card over the model:** Walk in · 3D · Plan.
- **Toolbar under the model:** Furniture, Dimensions, Fog, time slider, season, previous/next view,
  hint text, zoom − +, full screen. Up to nine controls; two rows on a phone.
- **Below the viewer:** homes list (4 cards) and a details panel (fee breakdown, eight features,
  three buttons).
- **Booking dialog:** four steps.

Findings:

- **Redundant.**
  - "Book a tour" appears up to four times, and up to four primary buttons are on screen at once.
  - "Property", "3D" and "Floor plan" overlap: two of them are the same floor shown two ways.
  - "Plan" and "3D" on the home card repeat the tabs.
  - "Explore the property" only scrolls.
- **Buried.**
  - Price breakdown, availability and the homes list sit below the viewer: one screen down on a
    laptop, three on a phone.
  - Nothing shows where the visitor is or what comes next.
- **Confusing.**
  - Fog, season and time of day sit beside the main actions.
  - Two different "3D" views.
  - Jargon: "Live 3D", "360° photo".
- **Slow.**
  - Opening the 3D floor view jumps the camera before it flies.
  - The camera eases out but not in.
  - Panning can lose the building.
  - On a phone the toolbar wraps, and the price is far from the model.

## Section 1: guide, don't dump

- **One action rail.**
  - **Desktop:** a sticky right rail beside the viewer.
  - **Phone:** a bottom bar with a sheet that opens from it.
  - It holds the journey (Explore → Choose a home → Tour → Apply & sign), the home picker, the
    chosen home's essentials (beds/baths, size, total price, availability) and the one primary
    button.
  - The button reads "Book a tour", then "Apply now" once a tour is booked, then "Sign lease".
  - Leased homes get "Join the waitlist".
- **Progressive disclosure.** Cost breakdown, what's inside and room sizes open on tap.
- **One primary button per screen.** The intro buttons and the home card become secondary; the
  header and details-panel buttons go.
- **Plain language.** "360° photo / Live 3D" becomes "Photo / 3D model".
- **Apply and sign are section 4.** Until then "Apply now" says so plainly rather than faking a form.

## Section 2: navigation and movement

- **Three views: Building · Floor plan · Walk-through.**
  - Floor plan merges the 3D cutaway and the 2D plan, with a small 3D / 2D switch and the
    Ground / Upper switch.
  - Breadcrumbs (The Linden › Home B › Upper floor › Kitchen) go back up a level.
- **Every camera move is an eased fly** (ease-in-out, 600–900 ms), including the switch into the
  floor view, which now starts from where the camera is.
- **Clamps.**
  - Zoom and tilt limits per view.
  - The orbit point is held inside a box around the building or the home, so you can't get lost
    or go under the ground.
- **Controls.**
  - A small control cluster on the model: zoom in, zoom out, rotate left and right (single-tap
    alternatives to dragging, WCAG 2.5.7) and **Reset view**. Reset undoes any camera move and,
    inside, returns to the front door.
  - Furniture, dimensions, fog, time and season move into one "Light & furniture" popover.
- **Filters.**
  - One compact sheet: bedrooms, max total monthly cost, move in by.
  - Matching homes glow on the model and their tags light up; the others dim. A count and "Clear"
    sit on the chip.

## Done when (sections 1–2)

- At most one primary button visible at a time.
- The rail or bar never shows more than about six facts before a tap.
- Every camera move is animated and Reset view brings back the start.
- No horizontal scroll at 390 px.
- No console errors.
- After screenshots at 1440 and 390 px for every main state.
