# Apex Motors - Design Specification

## Canvas
- Base background: #0A0A0B
- Elevated surface: #121214
- Surface border: rgba(255,255,255,0.07)
- Text primary: #F4F1EA
- Text secondary: #8B8B90
- Accent: #F0A030 (primary CTA, active chips, live status dot only)

## Typography
- Display: Inter Tight / system sans, weight 600-700, letter-spacing -0.04em, clamp 44px -> 108px
- Body: Inter, 15-16px, 400, line-height 1.7
- Micro labels: 11px uppercase, letter-spacing 0.18em, color #8B8B90

## Spacing and shape
- Section padding 120px desktop / 72px mobile
- Container 1280px max, 24px gutters
- Card radius 18px, chips pill, buttons pill
- Hairlines 1px rgba(255,255,255,0.07) only as grid separators

## Components
- Sticky nav: transparent -> rgba(10,10,11,0.72) + blur(18px) after 40px
- Hero: full bleed photo, gradient scrim, oversized headline bottom-left, 3 cell spec strip
- Inventory filter chips, active = amber
- Car card: 16:10 photo, name, price, spec row, save heart
- Featured split: sticky text column + imagery column
- Testimonials 3 col, FAQ accordion, amber CTA band, 4 col footer with live dot

## Motion
- 200-300ms cubic-bezier(0.22,1,0.36,1)
- Card hover translateY(-4px) + border brighten
- Scroll reveal, disabled under prefers-reduced-motion

## Responsive
- 1080 / 860 / 640 / 380 breakpoints; 3 -> 2 -> 1 column
