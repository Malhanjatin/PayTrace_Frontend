# PayTrace design system

Every page and component uses this design. The login page is the reference for how it looks.
Build new screens from the parts below. Do not copy styles from another component.

## Where the design lives

| Part | Place |
| --- | --- |
| Colours, fonts, sizes, spacing, radius, shadows, motion | Variables in `app/globals.css` |
| Reusable parts | `components/` |
| Page frame for the dashboard | `app/(private)/layout.tsx` |
| Automatic check | `scripts/check-design.mjs`, part of `npm run lint` |

## Look

- **Surfaces:** near-black `--color-bg`, then `--gradient-panel` for cards, then `--color-raised` for
  a box inside a card. Depth comes from these three steps, not from glows.
- **Text:** near-white for headings and labels, `--color-text-muted` for supporting text.
- **Blue-purple:** the main action, focus and steps that worked.
- **Orange:** the step where a payment stopped, and its cause.
- **Red:** form errors only.
- **Brand gradient, orange to purple:** one headline accent per page, the header tagline, and the
  line that leads from a failure to its explanation.
- **Backdrop:** a soft light and faint dots at the top of every page, set on `body` in
  `globals.css`. Do not add other glows.
- **Light from above:** card borders and surfaces are slightly lighter at the top.
- **Fonts:** Inter for everything. Instrument Serif italic for the headline accent and
  the header tagline only. Times use
  even-width digits (`tabular-nums`), so they line up.
- **Alignment:** everything starts on the left edge of its column. Do not centre text.
- **Size:** fields and buttons are `--control-height`. Controls use `--radius-sm`, cards `--radius-lg`.
- **Spacing:** use the `--space-*` scale, `--field-gap` between fields and `--section-gap`
  before a main button.
- **Page frame:** `--page-width` and `--page-padding`. Dashboard pages use the narrower `--dashboard-width`.

## Components

| Component | Use it for |
| --- | --- |
| `Card` | Any box of content. `"panel"` for forms and main content, `"compact"` for supporting content. |
| `Button` | The main action, with an arrow that moves on hover. `loadingText` shows a spinner and blocks clicks. `variant="secondary"` is a small, quiet button for other actions. |
| `ButtonLink` | A link that looks like `Button`. Use it to go somewhere, and `Button` to do something. |
| `IconButton` | A button with only an icon. `label` is required. |
| `TextField` | A text input with label, icon and error message |
| `Alert` | A problem with the whole form or page |
| `Icons` | All line icons. Add new ones here, on the same 24 by 24 grid. |
| `Timeline` | The events of one order. Takes any number of steps, and turns into a list when narrow. |
| `Header` | The bar at the top of every page, with the logo. Put a button inside it to show it on the right, and links in `nav`. `logoHref` makes the logo a link. |
| `MainMenu` | The menu of the signed-in pages. Goes in `nav` of `Header`, with `hideTagline`. |
| `PageTitle` | The `h1` of a dashboard page, with one gradient accent, a sentence and buttons. |
| `NoData` | Shown instead of a page when no data is connected. |
| `Logo` | The logo and name. Already inside `Header`. With `href` it is a link that loads the page again. |

`Timeline` and the headline respond to their container. Put `container-type: inline-size` on the
element around them, as `LoginSidePanel.module.css` does.

## Public page

The sections below the sign-in form are in `features/marketing/components/`. Each one is a `Section`,
which sets the heading and the space to the header.

- Cards in a grid are `--space-5` apart, and `--space-4` below 900px.
- `--section-space` is the space between sections, and `--text-section` the size of their headings.
- Orange icons are only for problems. Purple is for solutions, steps and links.
- Neighbouring sections look different: cards, a grid beside the heading, a line of steps, plain text.
- `--header-height` must match the real height of the header, because it keeps headings clear of it.

- The header link of the section being read is marked with a line that ends in a dot.
- `ScrollLine` winds down the page and draws itself while scrolling. It stays in the page edges and
  between sections, never behind text. It is orange at the problem and purple after it.

## Example

```tsx
<Card aria-labelledby="search-heading">
  <h2 id="search-heading">Find an order</h2>
  <TextField id="order" label="Order number" icon={<SearchIcon />} error={error} />
  <Button type="submit" loadingText={searching && "Searching"}>Search</Button>
</Card>
```

`SearchIcon` does not exist yet. It would be added to `Icons`.

## Rules

The check in `npm run lint` fails on these:

- a colour written outside `app/globals.css`
- a font that is not `var(--font-sans)` or `var(--font-serif)`
- `!important`
- an inline `style`

These need a person to check:

- An existing component is used where one fits. If a style is needed twice, it becomes a component.
- Components set no outer margin. The page or component using them sets the spacing.
- Text contrast is at least 4.5:1, and keyboard focus is visible.
- The page works from 320px wide, in one column below 900px where columns would be cramped.
- Movement is 150ms and turned off for people who prefer reduced motion. Longer animation is only
  for the logo and the timeline, and it stops by itself within 5 seconds. The scroll line moves only
  while the visitor scrolls, and the line under a header link takes 250ms.
