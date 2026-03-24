# Project tracker (multi-view UI)

React + TypeScript app with Kanban, virtualized list, and a month timeline. Drag-and-drop and virtual scrolling are implemented without third-party libraries for those features.

## Setup

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

Deploy the `dist` folder after `npm run build` to any static host (Vercel/Netlify: set build command to `npm run build` and output to `dist`).

## State management

**Zustand** keeps tasks, filters, list sort, and view mode in one place. The store is easy to read from any view without prop drilling, plays well with TypeScript, and avoids the boilerplate of Context + `useReducer` for this size of app. URL-driven filters still hydrate the store through `useUrlFilters`, so the address bar and the store stay aligned without duplicating logic in every component.

## Virtual scrolling (list view)

Rows use a fixed height (`52px`). On scroll, the component computes the first and last visible row from `scrollTop` and viewport height, expands that window by **5 rows above and below**, and only renders that slice. Spacers use `paddingTop` and `paddingBottom` so the scrollable height stays `rowCount × rowHeight`, which keeps the scrollbar accurate for 500+ tasks without mounting every row.

## Drag and drop (Kanban)

Kanban uses **pointer events** (`pointerdown` / `pointermove` / `pointerup`) so the same path works for mouse and touch. On drag start, the card’s bounds are measured; the list slot is replaced by a **placeholder** of the same height so the column does not jump. A `position: fixed` ghost follows the cursor with reduced opacity and a drop shadow. Columns highlight while hovered. If the pointer releases outside a column, the ghost animates back to the origin rectangle using a short CSS transition on `left`/`top`, then state clears.

## Lighthouse

Run a production build (`npm run build && npm run preview`), open Chrome DevTools → Lighthouse → Performance (desktop), and save the report PNG into the repository (for example `docs/lighthouse-desktop.png`). Paste or embed that image in this README where you submit the assessment.

---

## Assessment explanation (150–250 words)

The hardest UI problem was **Kanban drag-and-drop that behaves on both pointer types** while keeping the column layout stable. I used native pointer events with capture on the card, a measured placeholder at the original index, and a fixed ghost for the visual drag. Hit-testing uses column bounding boxes and per-slot midpoints to pick an insertion index; invalid drops animate the ghost back with a CSS transition so the card does not vanish abruptly.

**Placeholder / layout shift:** the dragged card is removed from the flex flow and replaced by an empty box with the same height as the pre-drag measurement, so siblings do not reflow unpredictably. The floating layer is independent of document flow.

**Refactor with more time:** extract drag logic into a small hook (`usePointerColumnDrag`) with unit-tested index math, and add automated tests for same-column moves, cross-column moves, and touch sequences. I would also add reduced-motion handling and optional keyboard reordering for accessibility.
