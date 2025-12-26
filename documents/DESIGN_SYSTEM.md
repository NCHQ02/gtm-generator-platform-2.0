# Design System Guide - Bauhaus

**GTM JSON Generator - Bauhaus Design System Documentation**

Complete visual design system guide for maintaining consistency and implementing new features.

---

## 📋 Table of Contents

- [Design Philosophy](#design-philosophy)
- [Design Tokens](#design-tokens)
- [Typography System](#typography-system)
- [Color System](#color-system)
- [Component Patterns](#component-patterns)
- [Layout Principles](#layout-principles)
- [Animation & Motion](#animation--motion)
- [Responsive Design](#responsive-design)
- [Implementation Guide](#implementation-guide)
- [Common Patterns](#common-patterns)

---

## 🎨 Design Philosophy

### Bauhaus Principles

The GTM JSON Generator follows **Bauhaus design philosophy** - a revolutionary 1920s movement that championed "form follows function" while celebrating pure geometric beauty.

**Core Concept:**  
The interface is not merely a layout—it is a **geometric composition**. Every section is constructed rather than designed. Think of each page as a Bauhaus poster brought to life: shapes overlap, borders are thick and deliberate, colors are pure primaries.

### Design DNA

```
Function + Geometry = Bauhaus Interface
```

**Key Characteristics:**

1. **Geometric Purity**

   - All elements derive from circles, squares, and triangles
   - No soft rounded corners (only `rounded-none` or `rounded-full`)
   - Deliberate geometric compositions

2. **Hard Shadows**

   - 4px and 8px offset shadows
   - No blur/spread (sharp edges only)
   - Creates depth through layering

3. **Color Blocking**

   - Entire sections use solid primary colors
   - No gradients or subtle transitions
   - Bold, unapologetic color choices

4. **Thick Borders**

   - 2px (mobile) and 4px (desktop) black borders
   - Define every major element
   - Create strong visual hierarchy

5. **Asymmetric Balance**

   - Grids are used but intentionally broken
   - Overlapping elements create tension
   - Dynamic visual rhythm

6. **Constructivist Typography**

   - Massive uppercase headlines
   - Tight tracking and leading
   - Extreme contrast between display and body text

7. **Functional Honesty**
   - No decorative fluff
   - Everything serves a purpose
   - Direct and declarative

### Emotional Vibe

```
Constructivist • Geometric • Modernist
Artistic-yet-Functional • Bold • Architectural
```

The design should feel:

- **Confident** (not timid or apologetic)
- **Precise** (not loose or organic)
- **Purposeful** (not decorative or whimsical)
- **Modern** (timeless 1920s modernism)

---

## 🎯 Design Tokens

### Color Palette

**Single Palette - Light Mode Only**

The palette is strictly limited to Bauhaus primaries plus stark black and white.

```css
/* Background & Foreground */
--bauhaus-bg: #F0F0F0        /* Off-white canvas */
--bauhaus-text: #121212      /* Stark black */
--bauhaus-black: #121212     /* Pure black */

/* Primary Colors */
--bauhaus-red: #D02020       /* Bauhaus Red */
--bauhaus-blue: #1040C0      /* Bauhaus Blue */
--bauhaus-yellow: #F0C020    /* Bauhaus Yellow */

/* Neutrals */
--bauhaus-muted: #E0E0E0     /* Light gray */
--bauhaus-border: #121212    /* Border color (black) */
```

**Usage Rules:**

| Color               | Use Cases                                               |
| ------------------- | ------------------------------------------------------- |
| Red `#D02020`       | Primary CTAs, important alerts, accent sections         |
| Blue `#1040C0`      | Secondary actions, informational elements, brand accent |
| Yellow `#F0C020`    | Warning states, highlights, positive sentiment          |
| Black `#121212`     | All text, all borders, footer background                |
| Off-White `#F0F0F0` | Main background                                         |
| White `#FFFFFF`     | Card backgrounds, button text on colored backgrounds    |

**Color Blocking Sections:**

```
Hero Right Panel    → Blue (#1040C0)
Stats Section       → Yellow (#F0C020)
Benefits Section    → Red (#D02020)
Footer              → Black (#121212)
```

### Typography

**Font Family:**

```css
font-family: "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

**Import from Google Fonts:**

```html
<link
  href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;700;900&display=swap"
  rel="stylesheet"
/>
```

**Why Outfit?**

- Geometric sans-serif with circular letterforms
- Clean geometry embodies Bauhaus principles
- Excellent readability at all sizes
- Strong personality without being decorative

**Type Scale:**

| Element       | Mobile    | Tablet    | Desktop   | Weight       | Transform |
| ------------- | --------- | --------- | --------- | ------------ | --------- |
| Hero Headline | text-4xl  | text-6xl  | text-8xl  | 900 (black)  | uppercase |
| Section Title | text-3xl  | text-4xl  | text-5xl  | 900 (black)  | uppercase |
| Card Title    | text-xl   | text-2xl  | text-3xl  | 700 (bold)   | uppercase |
| Subheading    | text-lg   | text-xl   | text-2xl  | 700 (bold)   | uppercase |
| Body Text     | text-base | text-base | text-lg   | 500 (medium) | none      |
| Small Text    | text-sm   | text-sm   | text-base | 500 (medium) | none      |
| Labels        | text-xs   | text-xs   | text-sm   | 700 (bold)   | uppercase |

**Line Height:**

```css
/* Headlines: Tight */
line-height: 0.9; /* leading-[0.9] */

/* Subheadings: Normal */
line-height: 1.2; /* leading-tight */

/* Body: Relaxed */
line-height: 1.75; /* leading-relaxed */
```

**Letter Spacing:**

```css
/* Headlines */
letter-spacing: -0.05em; /* tracking-tighter */

/* Subheadings */
letter-spacing: -0.025em; /* tracking-tight */

/* Labels */
letter-spacing: 0.1em; /* tracking-widest */

/* Body */
letter-spacing: 0; /* tracking-normal */
```

### Spacing Scale

```css
4px   → space-1
8px   → space-2
12px  → space-3
16px  → space-4
24px  → space-6
32px  → space-8
48px  → space-12
64px  → space-16
96px  → space-24
```

**Section Padding:**

| Device  | Padding      |
| ------- | ------------ |
| Mobile  | `py-12 px-4` |
| Tablet  | `py-16 px-6` |
| Desktop | `py-24 px-8` |

### Borders & Radius

**Border Widths:**

```css
Mobile:  border-2  (2px)
Desktop: border-4  (4px)
Section Dividers: border-b-4 (4px)
```

**Border Radius:**

```css
Square:  rounded-none  (0px)
Circle:  rounded-full  (9999px)

/* NO IN-BETWEEN VALUES */
/* Never use rounded-sm, rounded-md, rounded-lg */
```

### Shadows (Hard Offset)

**Shadow System:**

```css
/* Small Shadow */
shadow-[3px_3px_0px_0px_black]
shadow-[4px_4px_0px_0px_black]

/* Medium Shadow */
shadow-[6px_6px_0px_0px_black]

/* Large Shadow */
shadow-[8px_8px_0px_0px_black]
```

**Usage:**

| Element     | Shadow Size |
| ----------- | ----------- |
| Buttons     | 4px         |
| Small Cards | 4px         |
| Large Cards | 8px         |
| Modals      | 8px         |
| Dropdowns   | 6px         |

**Interactive States:**

```css
/* Hover: Lift */
hover:-translate-y-1

/* Active: Press Down */
active:translate-x-[2px]
active:translate-y-[2px]
active:shadow-none
```

---

## 🎭 Component Patterns

### Buttons

**Primary (Red CTA):**

```tsx
<button
  className="
  bg-bauhaus-red 
  text-white 
  font-bold 
  uppercase 
  tracking-wider
  px-6 py-3
  border-2 border-bauhaus-black
  shadow-[4px_4px_0px_0px_black]
  hover:bg-bauhaus-red/90
  active:translate-x-[2px] 
  active:translate-y-[2px] 
  active:shadow-none
  transition-all duration-200
"
>
  Get Started
</button>
```

**Secondary (Blue):**

```tsx
<button
  className="
  bg-bauhaus-blue 
  text-white 
  font-bold 
  uppercase 
  tracking-wider
  px-6 py-3
  border-2 border-bauhaus-black
  shadow-[4px_4px_0px_0px_black]
  hover:bg-bauhaus-blue/90
  active:translate-x-[2px] 
  active:translate-y-[2px] 
  active:shadow-none
  transition-all duration-200
"
>
  Learn More
</button>
```

**Yellow (Warning/Highlight):**

```tsx
<button
  className="
  bg-bauhaus-yellow 
  text-bauhaus-black 
  font-bold 
  uppercase 
  tracking-wider
  px-6 py-3
  border-2 border-bauhaus-black
  shadow-[4px_4px_0px_0px_black]
  hover:bg-bauhaus-yellow/90
  active:translate-x-[2px] 
  active:translate-y-[2px] 
  active:shadow-none
  transition-all duration-200
"
>
  Upgrade Now
</button>
```

**Outline (Neutral):**

```tsx
<button
  className="
  bg-white 
  text-bauhaus-black 
  font-bold 
  uppercase 
  tracking-wider
  px-6 py-3
  border-2 border-bauhaus-black
  shadow-[4px_4px_0px_0px_black]
  hover:bg-gray-50
  active:translate-x-[2px] 
  active:translate-y-[2px] 
  active:shadow-none
  transition-all duration-200
"
>
  Cancel
</button>
```

**Ghost (Minimal):**

```tsx
<button
  className="
  bg-transparent
  text-bauhaus-black 
  font-bold 
  uppercase 
  tracking-wider
  px-6 py-3
  hover:bg-gray-200
  transition-colors duration-200
"
>
  Skip
</button>
```

### Cards

**Basic Card:**

```tsx
<div
  className="
  bg-white
  border-4 border-bauhaus-black
  shadow-[8px_8px_0px_0px_black]
  p-6
  hover:-translate-y-1
  transition-transform duration-200
"
>
  {/* Card content */}
</div>
```

**Card with Geometric Decoration:**

```tsx
<div
  className="
  relative
  bg-white
  border-4 border-bauhaus-black
  shadow-[8px_8px_0px_0px_black]
  p-6
"
>
  {/* Top-right geometric decoration */}
  <div
    className="
    absolute top-4 right-4
    w-2 h-2
    rounded-full
    bg-bauhaus-red
  "
  />

  {/* Card content */}
</div>
```

**Colored Card (Feature Highlight):**

```tsx
<div
  className="
  bg-bauhaus-blue
  text-white
  border-4 border-bauhaus-black
  shadow-[8px_8px_0px_0px_black]
  p-6
"
>
  <h3 className="text-2xl font-black uppercase mb-4">Feature Title</h3>
  <p className="font-medium leading-relaxed">Description text here...</p>
</div>
```

### Inputs

**Text Input:**

```tsx
<input
  type="text"
  className="
    w-full
    px-4 py-3
    border-2 border-bauhaus-black
    focus:border-bauhaus-blue
    focus:outline-none
    focus:ring-2 focus:ring-bauhaus-blue focus:ring-offset-2
    font-medium
    transition-all duration-200
  "
  placeholder="Enter text..."
/>
```

**Textarea:**

```tsx
<textarea
  className="
    w-full
    px-4 py-3
    border-2 border-bauhaus-black
    focus:border-bauhaus-blue
    focus:outline-none
    focus:ring-2 focus:ring-bauhaus-blue focus:ring-offset-2
    font-medium
    resize-none
    transition-all duration-200
  "
  rows={4}
  placeholder="Enter description..."
/>
```

**Select Dropdown:**

```tsx
<select
  className="
  w-full
  px-4 py-3
  border-2 border-bauhaus-black
  bg-white
  font-bold
  uppercase
  text-xs
  cursor-pointer
  focus:border-bauhaus-blue
  focus:outline-none
  transition-all duration-200
"
>
  <option value="trial">Trial</option>
  <option value="user">User</option>
  <option value="admin">Admin</option>
</select>
```

### Badges & Tags

**Status Badge:**

```tsx
<span
  className="
  inline-flex items-center gap-1
  px-2 py-1
  bg-bauhaus-yellow
  text-bauhaus-black
  text-xs font-black uppercase
  border border-bauhaus-black
"
>
  <Check className="w-3 h-3" />
  Active
</span>
```

**Count Badge:**

```tsx
<span
  className="
  inline-flex items-center justify-center
  w-6 h-6
  rounded-full
  bg-bauhaus-red
  text-white
  text-xs font-black
  border-2 border-bauhaus-black
"
>
  5
</span>
```

### Modal / Dialog

```tsx
<div
  className="
  fixed inset-0 z-50
  flex items-center justify-center
  p-4
"
>
  {/* Backdrop */}
  <div
    className="
    absolute inset-0
    bg-bauhaus-black/80
    backdrop-blur-sm
  "
  />

  {/* Modal */}
  <div
    className="
    relative z-10
    bg-white
    w-full max-w-md
    border-4 border-bauhaus-black
    shadow-[20px_20px_0px_0px_#f0c020]
  "
  >
    {/* Header */}
    <div
      className="
      p-5
      border-b-4 border-bauhaus-black
      bg-bauhaus-red
      text-white
    "
    >
      <h3
        className="
        text-xl font-black uppercase
        tracking-wide
      "
      >
        Modal Title
      </h3>
    </div>

    {/* Content */}
    <div className="p-8">{/* Modal body */}</div>

    {/* Footer */}
    <div
      className="
      p-5
      bg-gray-50
      border-t-4 border-bauhaus-black
      flex justify-end gap-3
    "
    >
      <button className="...">Cancel</button>
      <button className="...">Confirm</button>
    </div>
  </div>
</div>
```

### Toast Notifications

```tsx
<div
  className="
  bg-white
  border-2 border-bauhaus-black
  shadow-[4px_4px_0px_0px_black]
  p-4
  flex items-start gap-3
"
>
  {/* Icon */}
  <div
    className="
    w-8 h-8
    rounded-full
    bg-bauhaus-yellow
    border-2 border-bauhaus-black
    flex items-center justify-center
    shrink-0
  "
  >
    <Check className="w-4 h-4" />
  </div>

  {/* Content */}
  <div className="flex-1">
    <h4
      className="
      font-bold uppercase text-xs
      text-bauhaus-black mb-1
    "
    >
      Success
    </h4>
    <p className="font-medium text-sm">Your changes have been saved.</p>
  </div>
</div>
```

---

## 📐 Layout Principles

### Container Widths

```css
max-w-7xl  /* Main content sections (1280px) */
max-w-5xl  /* Forms and focused content (1024px) */
max-w-3xl  /* Article content (768px) */
```

### Grid Systems

**Stats Grid (4 columns on desktop):**

```tsx
<div
  className="
  grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
  divide-y sm:divide-y-0 sm:divide-x
  divide-bauhaus-black
  border-4 border-bauhaus-black
"
>
  <div className="p-6 text-center">
    <div className="text-4xl font-black">23</div>
    <div className="text-xs font-bold uppercase">Builds</div>
  </div>
  {/* Repeat for other stats */}
</div>
```

**Feature Grid (3 columns on desktop):**

```tsx
<div
  className="
  grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3
  gap-8
"
>
  {features.map((feature) => (
    <div className="card">...</div>
  ))}
</div>
```

### Section Structure

**Standard Section:**

```tsx
<section
  className="
  py-12 md:py-16 lg:py-24
  px-4 md:px-6 lg:px-8
  border-b-4 border-bauhaus-black
  bg-bauhaus-bg
"
>
  <div className="max-w-7xl mx-auto">
    {/* Section header */}
    <div className="mb-12 md:mb-16">
      <h2
        className="
        text-3xl sm:text-4xl lg:text-5xl
        font-black uppercase
        tracking-tighter
        leading-none
        mb-4
      "
      >
        Section Title
      </h2>
      <p
        className="
        text-base sm:text-lg
        font-medium
        leading-relaxed
        max-w-3xl
      "
      >
        Section description...
      </p>
    </div>

    {/* Section content */}
    <div>{/* Content here */}</div>
  </div>
</section>
```

**Colored Section:**

```tsx
<section
  className="
  py-24
  px-8
  bg-bauhaus-blue
  text-white
  border-b-4 border-bauhaus-black
"
>
  {/* Content with white text */}
</section>
```

---

## 🎬 Animation & Motion

### Transition Timing

```css
/* Standard: Fast and decisive */
transition-all duration-200 ease-out

/* Slower: For larger movements */
transition-all duration-300 ease-out
```

### Button Press Effect

```tsx
className="
  shadow-[4px_4px_0px_0px_black]
  active:translate-x-[2px]
  active:translate-y-[2px]
  active:shadow-none
  transition-all duration-200
"
```

### Card Hover Lift

```tsx
className="
  hover:-translate-y-1
  transition-transform duration-200
"
```

### Accordion Expand/Collapse

```tsx
<div
  className={`
  overflow-hidden
  transition-all duration-300
  ${open ? "max-h-96" : "max-h-0"}
`}
>
  {/* Content */}
</div>
```

### Icon Rotation

```tsx
<ChevronDown
  className={`
  w-5 h-5
  transition-transform duration-200
  ${open ? "rotate-180" : ""}
`}
/>
```

### Hover Scale

```tsx
className="
  group-hover:scale-110
  transition-transform duration-200
"
```

---

## 📱 Responsive Design

### Breakpoints

```css
sm:  640px   /* Tablet portrait */
md:  768px   /* Tablet landscape */
lg:  1024px  /* Desktop */
xl:  1280px  /* Large desktop */
2xl: 1536px  /* Extra large */
```

### Mobile-First Pattern

```tsx
{/* Always start with mobile styles */}
className="
  text-4xl           {/* Mobile */}
  sm:text-6xl        {/* Tablet */}
  lg:text-8xl        {/* Desktop */}

  px-4               {/* Mobile */}
  md:px-6            {/* Tablet */}
  lg:px-8            {/* Desktop */}

  border-2           {/* Mobile */}
  md:border-4        {/* Desktop */}
"
```

### Responsive Grid

```tsx
className="
  grid
  grid-cols-1        {/* Mobile: 1 column */}
  sm:grid-cols-2     {/* Tablet: 2 columns */}
  lg:grid-cols-3     {/* Desktop: 3 columns */}
  gap-4 sm:gap-6 lg:gap-8
"
```

### Hide on Mobile

```tsx
{
  /* Show only on desktop */
}
className = "hidden lg:block";

{
  /* Show only on mobile */
}
className = "lg:hidden";
```

---

## 🛠️ Implementation Guide

### Setting Up Design Tokens

**1. Import Google Font:**

```html
<!-- In index.html -->
<link
  href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;700;900&display=swap"
  rel="stylesheet"
/>
```

**2. Configure Tailwind (if using):**

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "sans-serif"],
      },
      colors: {
        "bauhaus-bg": "#F0F0F0",
        "bauhaus-text": "#121212",
        "bauhaus-black": "#121212",
        "bauhaus-red": "#D02020",
        "bauhaus-blue": "#1040C0",
        "bauhaus-yellow": "#F0C020",
      },
      boxShadow: {
        "hard-sm": "3px 3px 0px 0px #000",
        hard: "4px 4px 0px 0px #000",
        "hard-md": "6px 6px 0px 0px #000",
        "hard-lg": "8px 8px 0px 0px #000",
      },
    },
  },
};
```

**3. Global CSS:**

```css
/* index.css */
body {
  font-family: "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background-color: #f0f0f0;
  color: #121212;
}
```

### Component Checklist

When creating a new component:

```
□ Use Outfit font family
□ Apply proper font weights (400/500/700/900)
□ Use uppercase for headings
□ Apply border-2 (mobile) or border-4 (desktop)
□ Use hard offset shadows (no blur)
□ Choose appropriate primary color (red/blue/yellow)
□ Implement press effect for buttons
□ Add hover states
□ Use only rounded-none or rounded-full
□ Apply proper spacing scale (4/8/12/16/24px)
□ Test on mobile, tablet, desktop
```

---

## 📚 Common Patterns

### Hero Section

```tsx
<section
  className="
  min-h-screen
  grid lg:grid-cols-2
  bg-bauhaus-bg
"
>
  {/* Left: Content */}
  <div
    className="
    flex flex-col justify-center
    px-8 py-24
  "
  >
    <h1
      className="
      text-4xl sm:text-6xl lg:text-8xl
      font-black uppercase
      tracking-tighter
      leading-[0.9]
      mb-6
    "
    >
      Build GTM
      <br />
      Faster
    </h1>
    <p className="text-lg font-medium mb-8">
      AI-powered GTM configuration generator
    </p>
    <div className="flex gap-4">
      <button className="btn-primary">Get Started</button>
      <button className="btn-outline">Learn More</button>
    </div>
  </div>

  {/* Right: Geometric composition */}
  <div
    className="
    bg-bauhaus-blue
    flex items-center justify-center
    p-12
  "
  >
    {/* Abstract geometric shapes */}
  </div>
</section>
```

### Stats Bar

```tsx
<div
  className="
  grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
  divide-y sm:divide-y-0 sm:divide-x
  divide-bauhaus-black
  border-4 border-bauhaus-black
  bg-white
"
>
  {stats.map((stat) => (
    <div key={stat.label} className="p-6 text-center">
      <div
        className="
        text-4xl lg:text-5xl
        font-black
        text-bauhaus-red
        mb-2
      "
      >
        {stat.value}
      </div>
      <div
        className="
        text-xs font-bold uppercase
        tracking-widest
      "
      >
        {stat.label}
      </div>
    </div>
  ))}
</div>
```

### Feature Card

```tsx
<div
  className="
  relative
  bg-white
  border-4 border-bauhaus-black
  shadow-hard-lg
  p-8
  hover:-translate-y-1
  transition-all duration-200
"
>
  {/* Top-right decoration */}
  <div
    className="
    absolute top-4 right-4
    w-2 h-2
    rounded-full
    bg-bauhaus-yellow
  "
  />

  {/* Icon in bordered box */}
  <div
    className="
    inline-flex items-center justify-center
    w-12 h-12
    border-2 border-bauhaus-black
    bg-bauhaus-blue
    text-white
    mb-4
  "
  >
    <Icon className="w-6 h-6" />
  </div>

  <h3
    className="
    text-xl font-bold uppercase
    mb-3
  "
  >
    Feature Title
  </h3>

  <p
    className="
    font-medium
    leading-relaxed
  "
  >
    Feature description goes here...
  </p>
</div>
```

---

## ✅ Design Quality Checklist

### Visual Consistency

```
□ All headings are uppercase
□ Only Outfit font family used
□ Only black borders (no gray)
□ Only hard shadows (no blur)
□ Only rounded-none or rounded-full
□ Spacing follows 4/8/12/16/24px scale
□ Colors limited to palette (no custom colors)
```

### Interaction Polish

```
□ Buttons have press effect
□ Cards have hover lift
□ Icons have proper sizing (24px or 32px)
□ Focus states visible with offset ring
□ Transitions are snappy (200-300ms)
```

### Responsive Behavior

```
□ Mobile-first approach
□ Text scales appropriately
□ Borders scale (2px → 4px)
□ Grids collapse properly
□ All content readable on mobile
```

### Accessibility

```
□ Text contrast meets WCAG AA (4.5:1 minimum)
□ Focus indicators visible
□ Interactive elements min 44x44px touch target
□ Semantic HTML used
□ ARIA labels where needed
```

---

## 🚫 Anti-Patterns (DON'T DO THIS)

### ❌ Soft Rounded Corners

```tsx
/* WRONG */
className = "rounded-md rounded-lg rounded-xl";

/* CORRECT */
className = "rounded-none"; // or rounded-full
```

### ❌ Soft/Blurred Shadows

```tsx
/* WRONG */
className = "shadow-md shadow-lg drop-shadow";

/* CORRECT */
className = "shadow-[4px_4px_0px_0px_black]";
```

### ❌ Gradients

```tsx
/* WRONG */
className = "bg-gradient-to-r from-red-500 to-blue-500";

/* CORRECT */
className = "bg-bauhaus-red"; // Solid color only
```

### ❌ Mixed Fonts

```tsx
/* WRONG */
<h1 style={{ fontFamily: 'Arial' }}>Title</h1>

/* CORRECT */
<h1 className="font-sans">Title</h1>  // Uses Outfit
```

### ❌ Inconsistent Colors

```tsx
/* WRONG */
className = "bg-red-600 text-blue-800"; // Random Tailwind colors

/* CORRECT */
className = "bg-bauhaus-red text-white"; // System colors
```

---

## 📞 Design Support

### Resources

- [Bauhaus Movement History](https://en.wikipedia.org/wiki/Bauhaus)
- [Outfit Font on Google Fonts](https://fonts.google.com/specimen/Outfit)
- [Lucide Icons Library](https://lucide.dev)

### Need Help?

- **Design Questions**: design@gtmgenerator.com
- **Implementation Help**: See [CONTRIBUTING.md](./CONTRIBUTING.md)
- **Bug Reports**: GitHub Issues

---

**Last Updated:** 2025-12-26  
**Version:** 1.0  
**Design System Status:** ✅ Active & Consistent

_"Form follows function. Less is more. God is in the details."_  
— Bauhaus Principles
