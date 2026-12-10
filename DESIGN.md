# Prompt Relay — Design

**Status:** Design direction and color palette set for M3 (`design-done`).

---

## 1. Mood / vibe

Warm paper tones, bold headings, and crisp edges make Prompt Relay feel like a studio task board.

### References

- Pale surfaces, square cards, dashed empty states, and a hard offset shadow. [Kanban Desk by WhiteUI.Store](https://dribbble.com/shots/22756856-Neo-brutalism-inspired-Kanban-Desk)
- Warm neutrals and a clear hierarchy for a workspace that tracks project deliverables. [Marque by Fortheye](https://dribbble.com/shots/27556427-Marque-Creative-Operations-Dashboard)

### Anti-references

- Glassmorphism with translucent panels and gradient-heavy dashboards.

## 2. Color palette

The palette is defined in `tailwind.config.js`. Use Tailwind utilities such as `bg-brand-primary`, `bg-surface-page`, and `text-text-muted`.

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#2445D8` | Cobalt for the main action, links, and focus rings |
| `brand-accent` | `#C7DDF5` | Ice blue for the logo tile, progress card, modal header, and In Progress header |
| `surface-page` | `#F7F1E8` | Cream page background |
| `surface-card` | `#FFFCF6` | Warm white for cards and forms |
| `text-primary` | `#191817` | Dark ink for headings, body text, and strong borders |
| `text-muted` | `#625B53` | Secondary labels and counts |
| `interaction-ink` | `#203655` | Navy for the highlighted task title and expanding menus |
| `interaction-line` | `#486689` | Slate blue for card hover, menu outlines and focus rings |

### Board stages

| Token | Hex | Where it shows up |
|---|---|---|
| `stage-review` | `#D9CEFC` | Lavender header for Review |
| `stage-done` | `#B9E6C7` | Mint header for Done |

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#146B59` | Teal stripe and icon for features |
| `type-bug` | `#963D70` | Plum stripe and icon for bugs |

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#D8E9D1` | Soft green card more than 48 hours out |
| `due-warning` | `#F9E4A4` | Amber card in the final 24 hours |
| `due-overdue` | `#F4CEC8` | Coral card once the deadline passes |
| `due-neutral` | `#E8E3DB` | Stone card with a Done label regardless of due date |

Treat the due date as the end of that day in the browser's time zone. Use the base card surface for undated, unfinished tasks and for deadlines between the safe and warning thresholds.

Show the status and calendar date together in 14 px text in the card footer, such as “Overdue by 2 days · 8 Dec” and “Due today · 10 Dec.”

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | Barlow Condensed, bold | The condensed letterforms keep the board title and column headings prominent. |
| Body | DM Sans, regular or semibold | The open letterforms make task titles and forms easy to scan. |
| Monospace (tags, badges, code) | IBM Plex Mono | Fixed-width characters align dates and counts and make prompt metadata recognizable. |

### Sizes

- Page title at 36–42 px in bold, depending on available width
- Column headings at 24–28 px in bold
- Card titles at 24 px in bold
- Body text at 14 px in regular
- Metadata at 12 px in regular

## 4. Component principles

- Use square cards and columns with 2 px ink outlines and 4 px offset ink shadows. Set To Do on warm white and use ice blue, lavender, and mint for the other three headers. Give the four deliverable links the same card treatment in a row above the board.
- Use a cobalt fill, white text, and a 3 px offset ink shadow for the primary button. Give secondary actions an ink outline and a warm paper fill.
- Use a centered, warm white modal with a 2 px ink outline and stack labeled fields from task details to context.
- Highlight the task title in ice blue on hover, with navy text and a hard slate-blue card shadow. Expand the Status, Assignee, and Hand off menus in place, with ice blue for the active selection.
- Use a dashed outline and a short message for empty columns. Give each card a grip to reorder or move it across columns, and offer the status menu in the task modal.

## 5. Voice / microcopy

Use short action labels and plain confirmations.

| Where | Text |
|---|---|
| Main action | + New task |
| Empty column | No tasks here yet. |
| Toast after "Copy Prompt" | Prompt copied. |
| Toast after "Copy Context" | Context copied. |
| Delete confirmation | Delete this task? This is permanent. |
| Handoff toast | Assigned to {name}. |

## 6. Logo / wordmark

Set **Prompt Relay** in navy Barlow Condensed next to two offset message bubbles on a square ice-blue tile. Place the warm-white wordmark card beside a separate ice-blue completion card.

## 7. Out of scope (this hackathon)

To keep design tight, the following are explicitly not part of `design-done`:

- A dark mode toggle. Pick one mode and ship it.
- Multiple themes. One brand, applied consistently.
- Animations beyond a 200 ms fade on toast notifications.
- A custom icon set. Use [Lucide icons](https://lucide.dev) via Tailwind classes if you need any.

---

*DESIGN.md version: hackathon-starter v1*
