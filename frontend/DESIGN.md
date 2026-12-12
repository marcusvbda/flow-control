# VibeFlow design direction

Reading this as: a desktop cockpit that one developer keeps open all day beside the editor, in a
graphite instrument-panel language with one teal accent and liquid glass on the chrome.
Dial: ENERGY 2 / RHYTHM 2 / MOTION 2.

The owner's brief (2026-12-12): beautiful, clean, animated, easy to find your way, fluid enough to
use all day while programming, premium. Liquid glass stays, but not on everything.

## Identity

- **Motif:** the three stacked chevrons of the logo (a flow's waves). The waves of a flow are
  numbered `W01`, `W02` in mono, as the plan names them; that code is the one typographic voice
  repeated across the flow, the board and the review.
- **Accent:** teal `#00a19c` (`brand`). It marks the one main action of a screen (a tinted glass
  button) and work in motion (running, progress). Nothing else is teal-filled.
- **Theme:** dark only. Reason: a developer tool that sits next to a dark editor and a terminal
  all day; a light window beside them is a glare source. No toggle is shipped.

## Palette (2 neutrals + 1 accent + status)

| Token                     | Value                             | Use                                                                          |
| ------------------------- | --------------------------------- | ---------------------------------------------------------------------------- |
| `canvas`                  | `#0b0c0e`                         | the window                                                                   |
| `surface`                 | `#121418`                         | panels and rows (opaque: glass reads the colour under it with alpha ignored) |
| `surface-2`               | `#181b20`                         | hover, nested panels                                                         |
| `raised`                  | `#1c1f24`                         | what floats: dock, notices, palette                                          |
| `well`                    | `#0d0e11`                         | inputs, code, terminals                                                      |
| `ink` / `ink-2` / `muted` | `#eceef1` / `#b4bac1` / `#8a9099` | text, AA on every surface (muted 5.1:1 on `raised`)                          |
| `brand` / `brand-soft`    | `#00a19c` / `#4fc2bb`             | accent fill / accent as text                                                 |

Status colours carry meaning only: amber waits for you, red failed, teal-green done.
Sky blue was removed: "doing" is the accent, because it is work in motion.

## Liquid glass: where and why

Measured, not guessed: clear glass paints a picture of the page behind it (a Canvas2D walk of the
DOM) and takes it again whenever a box that contains it scrolls. Tinted glass does neither.

- **Clear glass only in the fixed chrome**: the top bar of each screen (outside the scrolling
  area), the sidebar's travelling lens (also on the Open / Completed and Terminal / Details
  switches), the ⋯ menus, dialogs and toasts.
- **Selects are solid** (`components/Select.tsx`, same UI SDK behaviour as the kit's): the kit's
  GlassSelect is clear glass only, and its list showed the page through it with nothing behind
  the options; inside a dialog its button bent the page behind the dialog.
- **Text fields are tinted glass** (`components/TextField.tsx`) for the same reason, with no
  clear-button droplet in forms. Search fields keep clear glass and the droplet.
- **Toasts sit at the bottom centre, above the terminal dock**: at the top right they covered
  the top bar's buttons that the user had just pressed.
- **Inside scrolling content, buttons are tinted glass** (`primary` teal, `secondary` graphite):
  they keep the swell and press of the kit and cost no snapshot.
- **Dense row tools are plain** (copy, row icons, dock tabs): glass on 30 small buttons is noise.
- **Dialog panes are near-opaque glass** (tint 0.92, frost 28 px, dim 0.6): the page behind must
  never read through the text.

## Controls

- **Checkboxes are drawn, not glass** (`index.css`, base layer): a 16 px box on `well` that fills
  teal with a carbon check, also for the "some of them" state. They sit in dense rows (the review's
  file tree) and in read-only plans, where a glass cap per row would be noise. The steps of a task
  use the same box.
- **Secondary tools of the top bar are icon-only below xl** (1280 px, the window's default width):
  Code Review, Run Action and Request changes keep their name as tooltip and for screen readers,
  so the title and the actions keep one row. The main action of the screen keeps its words, and so
  does Run Action while something runs or waits for the user.
- **A card that opens is one target, edge to edge**: its link's `::after` covers the card, and
  only the ⋯ menu sits above that cover. Nothing else in the card is a button (the path in a
  project card is text; it is copied from the project screen), and the `›` arrow opens it too.
- **Esc closes only what has nothing to lose**: the plan, a task, the privacy note. Forms and the
  windows with a terminal close from their buttons.
- **The terminal dock is resizable** from its top edge (drag, or focus it and use the arrows;
  double-click goes back to the default `min(16rem, 28dvh)`), and remembers the height.

## Shape, depth, type

- Radii: 6 px chips, 10 px rows and inputs, 14 px panels, pills only for glass buttons (the kit's).
- Shadow only on what floats over the page (dock notices, palette, dialogs).
- Type: the system UI face (SF Pro on macOS, Segoe UI on Windows). Reason: a desktop app should
  render like its OS, crisply, with nothing to load. Mono (`ui-monospace`) only for what is code:
  paths, task and wave ids, aliases, diffs.
- Titles are 20 to 22 px semibold; the screen title lives in the top bar and stays in view.

## Motion

- Screen content rises 6 px and fades in once (240 ms) when the screen opens: it says "new place".
- The first rows of a list follow 30 ms apart, once, never on refetch.
- A wave opens by growing its height (grid rows 0fr to 1fr, 260 ms): the board comes out of the row.
- Progress bars ease to their value (600 ms).
- Only things that need you pulse: the amber "waiting for you" dot. Nothing else loops.
- `prefers-reduced-motion` removes all of it.
