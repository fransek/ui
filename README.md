# Fransek UI

```bash
pnpm add @fransek/ui @base-ui/react clsx tailwind-merge tailwindcss lucide-react
```

```css
/* globals.css */
@import "tailwindcss";
@import "@fransek/ui";
```

## Stacking

Every overlay (dialogs, drawers, popovers, menus, selects, tooltips) sits on one
shared layer, `z-overlay` (`--z-index-overlay`, `1000`), and overlays stack by
the order they opened in. Toasts sit above them on `z-toast`
(`--z-index-toast`, `1100`). The page's own z-indexes stay under overlays as
long as they are lower than `--z-index-overlay`; override both variables on
`:root` to move the layers.

To keep the page's z-indexes out of the overlays' way entirely, wrap the app in
its own stacking context. Overlays are portaled to `body`, outside it:

```tsx
<body>
  <div className="isolate">{/* app */}</div>
</body>
```
