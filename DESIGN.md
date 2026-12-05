# Design System Specification (`design.md`)

**Aesthetic Direction:** Borderless Tonal Organic UI + Expressive Editorial Typography  
**Origin:** Extracted from the MyDairy design system, adapted for web applications & websites.

---

## 1. Core Philosophy

1. **Zero Visible Borders:** Never use `1px solid` outlines, boxed input borders, or horizontal `<hr>` / `Divider` lines to separate content. Separation is achieved strictly through **tonal surface contrast**, **generous whitespace (`12px–24px`)**, and **soft ambient shadows**.
2. **Expressive, Non-Generic Typography:** Never use overused default UI fonts (`Inter`, `Roboto`, `Poppins`, `Arial`, `System UI`). Pair a characterful geometric/grotesque display font with a warm handwritten accent font and tabular-numeral metrics.
3. **Organic, Tactile Surfaces:** Use generous corner radii (`18px–28px`), layered/stacked hero cards, pill-shaped chips/navigation docks, and subtle hand-drawn accents (`SVG` squiggly arrows & organic wave edges).
4. **No "AI Slop":** No purple-to-cyan gradients, no glowing neon card borders, no emojis used as UI icons, and no muddy black drop shadows.

---

## 2. Color Tokens (CSS Custom Properties)

### Light Mode (Warm Milk-Ivory Canvas)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#F6F7F2` | Root page background (Warm Milk-Ivory) |
| `--bg-surface` | `#FFFFFF` | Primary cards, modals, sheets (Crisp Milk White) |
| `--bg-recessed` | `#EDF1EA` | Inputs, chips, nested tiles, secondary buttons (Soft Oat-Sage) |
| `--text-primary` | `#0F172A` | Headings & primary body copy |
| `--text-muted` | `#526058` | Captions, metadata, placeholders |
| `--accent-primary` | `#15803D` | Primary CTAs, active states, hero surfaces (Deep Pasture Emerald) |
| `--accent-secondary` | `#22C55E` | Positive trends, secondary highlights (Growth Green) |
| `--accent-soft` | `#DCFCE7` | Soft emerald badge/pill background |
| `--accent-warm` | `#D97706` | Warnings, pending states, highlights (Harvest Butter Amber) |
| `--accent-warm-soft` | `#FEF3C7` | Soft amber badge background |
| `--danger` | `#DC2626` | Errors, destructive actions |
| `--danger-soft` | `#FEE2E2` | Soft error badge background |
| `--info` | `#0284C7` | Informational states |
| `--info-soft` | `#E0F2FE` | Soft info badge background |

### Dark Mode (Pine-Obsidian Canvas)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#0A110E` | Root page background (Pine-Obsidian) |
| `--bg-surface` | `#121E18` | Primary cards, modals, sheets (Elevated Forest) |
| `--bg-recessed` | `#192921` | Inputs, chips, nested tiles, secondary buttons (Deep Moss) |
| `--text-primary` | `#F1F5F9` | Headings & primary body copy |
| `--text-muted` | `#94A3B8` | Captions, metadata, placeholders |
| `--accent-primary` | `#34D399` | Primary CTAs & active states (Luminous Mint) |
| `--accent-cta-text` | `#0A110E` | High-contrast text on Luminous Mint buttons |

### Drop-in CSS Variables
```css
:root {
  --bg-canvas: #F6F7F2;
  --bg-surface: #FFFFFF;
  --bg-recessed: #EDF1EA;
  --text-primary: #0F172A;
  --text-muted: #526058;

  --accent-primary: #15803D;
  --accent-secondary: #22C55E;
  --accent-soft: #DCFCE7;
  --accent-warm: #D97706;
  --accent-warm-soft: #FEF3C7;
  --danger: #DC2626;
  --danger-soft: #FEE2E2;
  --info: #0284C7;
  --info-soft: #E0F2FE;

  --shadow-card: 0 6px 20px rgba(15, 23, 42, 0.04);
  --shadow-hero: 0 10px 24px rgba(21, 128, 61, 0.28);
  --shadow-dock: 0 12px 32px rgba(15, 23, 42, 0.08);
}

[data-theme="dark"] {
  --bg-canvas: #0A110E;
  --bg-surface: #121E18;
  --bg-recessed: #192921;
  --text-primary: #F1F5F9;
  --text-muted: #94A3B8;

  --accent-primary: #34D399;
  --accent-cta-text: #0A110E;

  --shadow-card: 0 6px 16px rgba(0, 0, 0, 0.20);
  --shadow-hero: 0 10px 24px rgba(52, 211, 153, 0.18);
  --shadow-dock: 0 12px 32px rgba(0, 0, 0, 0.35);
}
```

---

## 3. Typography System

Import from Google Fonts:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Caveat:wght@600;700&family=Patrick+Hand&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
```

| Role | Font Family | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|
| **Display / Headings** | `'Bricolage Grotesque', sans-serif` | `700–800` | `1.15–1.25` | `-0.03em` to `-0.015em` | Expressive, unmistakable personality |
| **Body / UI Copy** | `'Patrick Hand', cursive` (or `'Plus Jakarta Sans', sans-serif` for dense tables) | `400–600` | `1.35` | `0` | Warm, approachable editorial feel |
| **Handwritten Callouts** | `'Caveat', cursive` | `600–700` | `1.15` | `0` | Greetings, empty-state hints, arrow annotations |
| **Tabular Metrics / Prices** | `'Space Grotesk', sans-serif` | `700` | `1.1` | `-0.01em` | **Always** set `font-variant-numeric: tabular-nums;` |
| **Devanagari / Hindi Fallback** | `'Noto Sans Devanagari'` (headings), `'Kalam'` (handwritten) | `600–700` | `1.40–1.45` | `0` | Extra line-height prevents vowel-mark clipping |

---

## 4. Shape, Elevation & Spacing Rules

### Border Radius Scale
- **Inputs & Buttons:** `18px`
- **Standard Cards (`DairyCard`):** `24px`
- **Hero / Featured Cards (`StackedHeroCard`):** `28px`
- **Chips, Segmented Controls, Badges, Floating Nav Dock:** `9999px` (Full pill / stadium)

### Spacing & Layout
- **List / Card Gaps:** `12px–16px` vertical spacing (replaces `<hr>` / `Divider` lines).
- **Card Padding:** `18px–22px`.
- **Interactive Touch Targets:** Minimum `48px × 48px` for all buttons, tabs, and clickable chips.
- **Contrast:** Minimum `4.5:1` text contrast against all card and canvas surfaces.

---

## 5. Component Patterns

### A. Borderless Card (`DairyCard`)
- **Background:** `var(--bg-surface)`
- **Border:** `none`
- **Radius:** `24px`
- **Shadow:** `var(--shadow-card)`
- **Hover / Active:** Subtle scale (`scale(0.99)` on press) or gentle shadow lift; never a `1px` border highlight.

### B. Stacked Hero Card (`StackedHeroCard`)
- **Structure:** Primary hero container (`background: var(--accent-primary)`, `border-radius: 28px`, `padding: 22px`, `box-shadow: var(--shadow-hero)`) with a pseudo-element (`::before`) peeking `8px` above and `18px` inset horizontally at `28%` opacity (`border-radius: 28px`) to create layered tonal depth.
- **Optional Variant:** Subtle organic sine-wave SVG clip-path along the edges for featured/editorial banners.

### C. Borderless Inputs
- **Style:** `border: none; outline: none; background: var(--bg-recessed); border-radius: 18px; padding: 16px 18px;`
- **Focus State:** Subtle background shift or soft outer ambient ring (`box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.14);`), never a harsh outline.

### D. Buttons & Pills
- **Primary Button:** `background: var(--accent-primary); color: #FFFFFF (or #0A110E in dark); min-height: 52px; border-radius: 18px; border: none; font-family: 'Bricolage Grotesque'; font-weight: 700;`
- **Secondary / Recessed Button:** `background: var(--bg-recessed); color: var(--accent-primary); min-height: 50px; border-radius: 18px; border: none; font-family: 'Bricolage Grotesque'; font-weight: 600;`
- **Segmented Controls & Filter Chips:** Pill-shaped (`9999px`), recessed background when inactive, `var(--accent-primary)` fill with white text when active. Zero borders.

### E. Floating Pill Navigation Dock
- Replace full-width top/bottom bordered bars with a floating pill (`border-radius: 32px`, `background: var(--bg-surface)`, `box-shadow: var(--shadow-dock)`), lifted `16px` off the viewport edge, with active tab indicated by a soft `14%` opacity pill behind the icon.

### F. Expressive Hand-Drawn Accents
- **Hand-Drawn Squiggly Arrows:** Lightweight inline `<svg>` curved/wavy arrows paired with `Caveat` handwritten annotations pointing toward primary CTAs, empty states, or interactive drag/swipe controls.
- **Swipe / Drag-to-Confirm Pill:** Pill track (`var(--bg-recessed)`) with a draggable circular thumb (`var(--accent-primary)`) for high-intent confirmations.

---

## 6. Iconography, Motion & Loading

- **Icons:** Use **Lucide Icons** (`lucide-react`, `lucide`, or `flutter_lucide`) exclusively. Never use emojis (`🌾`, `📊`, `⚡`) as UI icons.
  - Inline: `18px`
  - Buttons / Lists: `20px–22px`
  - Navigation / Headers: `24px`
- **Loading States:** Use **skeleton shimmer placeholders** matching the card/text geometry instead of spinning loaders.
- **Motion:** Purposeful, subtle entrance transitions (`200ms` fade + `4px–8px` upward slide, `cubic-bezier(0.22, 1, 0.36, 1)`).
