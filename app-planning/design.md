Here's a full **Design System Spec** you can drop into your LLM prompt:

---

## 🎨 Design System: Discord Server Assistant

### Palette

```css
/* Discord-Inspired Color Tokens */

--background:         #1E1F22;   /* Main page bg */
--surface:            #2B2D31;   /* Cards, sidebar, modals */
--surface-hover:      #35373C;   /* Hover states */
--surface-active:     #3F4148;   /* Active/pressed states */
--border:             #3F4148;   /* Subtle borders */
--border-strong:      #5C5E66;   /* Focused borders */

--blurple:            #5865F2;   /* Primary actions, branding, links */
--blurple-hover:      #4752C4;   /* Primary hover */
--green:              #57F287;   /* Online, success, positive */
--yellow:             #FEE75C;   /* Warning, idle */
--red:                #ED4245;   /* Danger, dnd, destructive */
--fuchsia:            #EB459E;   /* Events, special highlights */

--text-primary:       #DBDEE1;   /* Main body text */
--text-secondary:     #B5BAC1;   /* Subtext, labels */
--text-muted:         #72767D;   /* Placeholder, disabled */
--text-link:          #00A8FC;   /* Links */

/* Light mode overrides (optional) */
--background-light:   #F2F3F5;
--surface-light:      #FFFFFF;
--text-primary-light: #313338;
```

### Typography

```css
--font-sans: 'Inter', system-ui, -apple-system, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

--text-xs:    0.75rem;    /* 12px — labels, timestamps */
--text-sm:    0.875rem;   /* 14px — body */
--text-base:  1rem;       /* 16px — default */
--text-lg:    1.125rem;   /* 18px — section headings */
--text-xl:    1.25rem;    /* 20px — card headings */
--text-2xl:   1.5rem;     /* 24px — page titles */
--text-3xl:   1.875rem;   /* 30px — dashboard numbers */
--text-4xl:   2.25rem;    /* 36px — hero stats */

--leading-tight:  1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
```

### Spacing Scale

```css
--space-1:  0.25rem;    /* 4px */
--space-2:  0.5rem;     /* 8px */
--space-3:  0.75rem;    /* 12px */
--space-4:  1rem;       /* 16px */
--space-5:  1.25rem;    /* 20px */
--space-6:  1.5rem;     /* 24px */
--space-8:  2rem;       /* 32px */
--space-10: 2.5rem;     /* 40px */
--space-12: 3rem;       /* 48px */
--space-16: 4rem;       /* 64px */
```

### Border Radius

```css
--radius-sm:    0.25rem;  /* 4px  — badges, inputs */
--radius-md:    0.5rem;   /* 8px  — cards, buttons */
--radius-lg:    0.75rem;  /* 12px — modals, dropdowns */
--radius-xl:    1rem;     /* 16px — large panels */
--radius-full:  9999px;   /* pills, avatars */
```

### Shadows

```css
--shadow-sm:   0 1px 2px rgba(0,0,0,0.3);
--shadow-md:   0 4px 8px rgba(0,0,0,0.4);
--shadow-lg:   0 8px 24px rgba(0,0,0,0.5);
--shadow-xl:   0 12px 48px rgba(0,0,0,0.6);
--shadow-glow-blurple: 0 0 12px rgba(88,101,242,0.4);
```

---

### 🧩 Component Design Principles

| Component | Style |
|---|---|
| **Buttons** | Rounded-md, bold text, hover lifts 1px shadow |
| **Cards** | Dark surface bg, rounded-lg, subtle border, padding-4 |
| **Sidebar** | Fixed 240px (collapsible to 60px icons-only), surface bg, bottom-border active indicator |
| **Top Bar** | 48px height, surface bg, bottom border, right-aligned user menu |
| **Data Tables** | Full-width, alternating row hover states, sticky header, sort arrows |
| **Modals** | Centered overlay, surface bg, rounded-xl, shadow-xl, backdrop blur |
| **Inputs** | Rounded-md, surface-hover bg, focus ring blurple, placeholder text-muted |
| **Tabs** | Underline style (blurple bottom border on active), text-sm |
| **Stat Cards** | Icon left, large number, small trend arrow, padding-4 |
| **Badges** | Rounded-full, padding-x-2, text-xs, role-colored dot |
| **Dropdowns** | Rounded-lg, surface bg, shadow-lg, hover highlight |
| **Avatars** | Rounded-full, 32px default, 40px in tables, 80px on profiles |
| **Charts** | Dark grid lines, blurple line/bar fills, muted axis labels |

---

### 📐 Layout Constants

```css
--sidebar-width:    240px;
--sidebar-collapsed: 60px;
--topbar-height:    48px;
--max-content-width: 1440px;
--content-padding:  var(--space-6);
```

---

### Responsive Breakpoints

```css
/* Tailwind defaults — use these */
sm:  640px
md:  768px
lg:  1024px
xl:  1280px
2xl: 1536px

/* Behavior */
--desktop: sidebar visible, multi-column layout
--tablet:  sidebar collapsed (icons only), 2-column grids
--mobile:  bottom nav bar, single column, stacked cards
```

---

### ✨ Animation Tokens

```css
--ease-out:     cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out:  cubic-bezier(0.65, 0, 0.35, 1);
--duration-fast:  150ms;
--duration-normal: 200ms;
--duration-slow:   300ms;

/* Usage: sidebar slide, modal fade, hover transitions */
```

---

### Layout Mockups (ASCII)

**Dashboard (Desktop)**
```
┌─────────────────────────────────────────────────────────────┐
│ [Logo]          Discord Assistant              [🔔] [👤]    │
├────────┬────────────────────────────────────────────────────┤
│        │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐              │
│ 📊     │  │ 1.2K │ │  342 │ │ 12.5K│ │  15  │              │
│ 👥     │  │Members│ │Online│ │ Msgs │ │Chans │              │
│ 🛡️     │  └──────┘ └──────┘ └──────┘ └──────┘              │
│ 💬     │  ┌──────────────────────┐ ┌──────────────────┐     │
│ ⚙️     │  │  📈 Member Growth    │ │  🏆 Top Channels │     │
│ 🤖     │  │     line chart      │ │     bar chart    │     │
│ 🎮     │  └──────────────────────┘ └──────────────────┘     │
│ 🔔     │                                                     │
└────────┴────────────────────────────────────────────────────┘
```

**Members Page**
```
┌─────────────────────────────────────────────────────────────┐
│ 👥 Members                        [🔍 Search...] [+ Add]   │
├─────────────────────────────────────────────────────────────┤
│ Filters: [All Roles ▾] [Status ▾] [Joined ▾] [Clear]      │
├─────────────────────────────────────────────────────────────┤
│ ☐ │ Avatar │ Username     │ Roles      │ Joined    │ Active│
│ ☐ │ 🟢     │ Alice        │ @Mod @VIP  │ Jan 2025  │ 2m   │
│ ☐ │ 🟡     │ Bob          │ @Member    │ Mar 2026  │ 1d   │
│ ☐ │ 🔴     │ Charlie      │ @Muted     │ Dec 2024  │ 5d   │
├─────────────────────────────────────────────────────────────┤
│ Showing 3 of 347                          < 1 2 3 ... 12 > │
└─────────────────────────────────────────────────────────────┘
```

---

That should give an LLM everything it needs to generate a consistent, polished UI. Want me to add anything else — like a dark/light mode theme file format or specific shadcn/ui theme config?