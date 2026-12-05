# SIPAT — Public Website Design Ruleset

**Reference:** Freshfield Group — Webflow  
**Reference URL:** https://freshfield-group-128.webflow.io/home-2  
**Design direction:** Modern Agricultural Editorial  
**Primary application:** SIPAT Public Website

---

## 1. Design Principles

All website pages and sections should follow these principles:

1. **Minimalism over decoration** — Avoid unnecessary visual elements, excessive borders, gradients, and shadows.
2. **Photography over illustration** — Prefer authentic agricultural photography, crops, farms, and natural environments.
3. **Typography establishes hierarchy** — Use large, expressive headlines and readable supporting text.
4. **Whitespace creates structure** — Give content enough breathing room. Do not overcrowd sections.
5. **Green establishes identity** — Use agricultural greens strategically for branding, navigation, and interactive elements.
6. **Content-driven layouts** — Layouts should emphasize the message and supporting imagery rather than decorative containers.
7. **Consistency across sections** — Maintain the same spacing, typography, colors, and component treatments throughout the website.

## 2. Color System

Use a restrained agricultural palette.

### Primary palette

| Token | Suggested value | Usage |
|---|---|---|
| Forest Green | `#075C32` | Primary brand color |
| Deep Green | `#064526` | Dark backgrounds |
| Leaf Green | `#146B3A` | Interactive elements |
| Sage Green | `#8DAA79` | Secondary accents |
| Off-white | `#F7F7F5` | Main background |
| Pure White | `#FFFFFF` | Content surfaces |
| Near Black | `#111111` | Primary typography |
| Neutral Gray | `#737373` | Secondary typography |

*These are estimated starting tokens based on the reference screenshots, not verified original website color values.*

### Color rules

- Use white or off-white as the dominant background.
- Use dark green for important brand sections and navigation variations.
- Use black or near-black for headlines.
- Use muted green for supporting accents.
- Avoid introducing too many unrelated accent colors.
- Maintain sufficient contrast between text and backgrounds.
- Do not use green for every element; preserve visual breathing room.

## 3. Typography

### Typography direction

Use a modern sans-serif typeface with clean geometric or contemporary grotesk characteristics.

The reference uses:
- Large, prominent headlines.
- Relatively light-to-regular headline weights.
- Compact headline line spacing.
- Readable body typography.
- Minimal decorative typography.

The original font family has not yet been verified.

### Recommended type scale

| Element | Desktop size | Weight |
|---|---:|---|
| Hero heading | 64–80px | 400–500 |
| Section heading | 42–56px | 400–500 |
| Subheading | 24–32px | 400–500 |
| Body text | 17–20px | 400 |
| Navigation | 15–17px | 400–500 |
| Buttons | 14–16px | 500 |
| Captions | 12–14px | 400 |

### Typography rules

- Headlines should have tight line-height, approximately 1.0–1.15.
- Body text should have comfortable line-height, approximately 1.45–1.65.
- Avoid excessively bold headlines.
- Use sentence case rather than unnecessary uppercase text.
- Limit headline width to encourage intentional line breaks.
- Maintain consistent font weights and hierarchy.

## 4. Layout System

### General layout

- Use a centered content container.
- Suggested maximum content width: 1280px.
- Suggested desktop horizontal padding: 48–64px.
- Use consistent section spacing.
- Allow images to extend across large portions of the viewport.
- Prefer asymmetrical editorial layouts over repetitive centered cards.

### Grid system

Use a 12-column conceptual grid for desktop layouts.

Recommended proportions:
- 50/50 split for hero sections.
- 40/60 or 45/55 for editorial image-and-text sections.
- Full-width layouts for panoramic imagery.
- Three- or four-column grids for feature collections.

### Whitespace

- Sections should have generous vertical spacing.
- Separate unrelated content using whitespace rather than decorative dividers.
- Maintain consistent alignment between section headings and their content.
- Avoid compressing multiple sections into a single viewport.

## 5. Navigation

### Appearance

- Horizontal navigation on desktop.
- Brand logo aligned to the left.
- Navigation links arranged in a single row.
- Primary CTA aligned to the right.
- Use a white or deep-green navigation background depending on the section and intended contrast.

### CTA styling

- Pill-shaped buttons.
- Rounded edges.
- Solid green background for primary actions.
- White text on dark-green buttons.
- Simple icons when they add meaning.
- Minimal or no shadow.

### Interaction

- Subtle hover color transitions.
- Clear active and focus states.
- Dropdown indicators should be simple arrows or chevrons.
- Avoid elaborate dropdown animations.

## 6. Hero Section

The hero is one of the most important visual elements.

### Preferred layout

Use an editorial split-screen composition.

- Left side: white or off-white content panel.
- Right side: large agricultural photograph.
- Large headline near the upper-middle portion of the content panel.
- Supporting description beneath the headline.
- Simple text CTA with an arrow.
- Optional secondary CTA.

### Image treatment

- Use high-quality landscape or aerial agricultural photography.
- Images should occupy substantial screen space.
- Use `object-fit: cover`.
- Apply subtle overlays only when necessary for text readability.
- Avoid unnecessary decorative image frames.

### Responsive behavior

- Stack the content and image vertically on mobile.
- Preserve the headline's hierarchy.
- Keep CTA elements accessible.
- Avoid forcing desktop proportions onto smaller screens.

## 7. Photography and Image Guidelines

Photography is a major part of the reference's identity.

### Preferred subjects

- Agricultural landscapes.
- Crop fields.
- Farmers and farming activities.
- Crop close-ups.
- Natural environments.
- Agricultural technology in use.
- Rural communities.

### Image composition

- Prefer natural lighting.
- Use realistic colors.
- Avoid overly saturated greens.
- Prioritize clear subjects and intentional composition.
- Use wide landscape imagery for banners and hero sections.
- Use consistent image treatments across related sections.

### Image presentation

- Use subtle corner rounding.
- Avoid thick borders.
- Avoid unnecessary shadows.
- Maintain appropriate aspect ratios.
- Use image overlays sparingly.

## 8. Section Design Patterns

The following patterns are inspired by the reference website's published page structure.

### A. Introduction section

- Centered heading.
- Limited text width.
- Generous vertical spacing.
- Optional primary CTA.
- Large supporting image beneath the introduction.

### B. Statistics section

- Large numerical values.
- Smaller descriptive labels.
- Short supporting descriptions.
- Consistent alignment.
- Minimal card decoration.

### C. Solutions or feature section

- Large section heading.
- Supporting introductory paragraph.
- Image-and-text combinations.
- Asymmetrical layouts.
- Clear CTA for further information.

### D. Values or principles section

- Grouped content.
- Tab-like navigation or selectable categories where appropriate.
- Supporting photography.
- Clear heading and description hierarchy.

### E. Feature cards

- Image-led presentation.
- Short title.
- Concise supporting description.
- Consistent image proportions.
- Minimal borders and shadows.

### F. Closing CTA

- Prominent heading.
- Short supporting message.
- One clear primary action.
- Contrasting background.
- Generous spacing.

## 9. Components

All reusable components should follow the same visual language.

### Buttons
- Pill-shaped.
- Consistent height.
- Simple typography.
- Subtle hover transitions.
- Clear primary and secondary variants.

### Cards
- Minimal decoration.
- Consistent padding.
- Optional photography.
- Clear content hierarchy.
- Avoid excessive shadows.

### Images
- Consistent aspect ratios.
- Subtle rounded corners.
- Appropriate cropping.
- Responsive image sizing.

### Links
- Minimal styling.
- Clear hover states.
- Underline treatment when appropriate.
- Optional directional arrow.

### Navigation menus
- Consistent spacing.
- Simple dropdown indicators.
- Clear active states.
- Accessible interaction.

## 10. Motion and Interaction

Motion should support usability rather than become decoration.

Recommended:
- Subtle fade-in on section entry.
- Gentle image transitions.
- Short button hover transitions.
- Simple carousel transitions.
- Smooth scrolling where appropriate.

Avoid:
- Excessive parallax.
- Constant moving backgrounds.
- Distracting animated elements.
- Long transitions.
- Animations that interfere with reading or navigation.

## 11. Responsive Design

### Desktop
- Preserve editorial split layouts.
- Use generous spacing.
- Utilize large imagery.
- Maintain the full navigation structure.

### Tablet
- Reduce headline sizes.
- Reduce horizontal padding.
- Adjust split layouts as necessary.
- Simplify multi-column sections.

### Mobile
- Stack editorial sections vertically.
- Replace desktop navigation with a compact menu.
- Reduce section spacing without overcrowding.
- Make buttons comfortably tappable.
- Ensure images remain visually prominent.
- Avoid horizontal overflow.

## 12. Design Anti-Patterns

Do not introduce these styles without a strong reason:

- Excessive glassmorphism.
- Neon colors.
- Heavy gradients.
- Excessive drop shadows.
- Unnecessary decorative shapes.
- Too many rounded containers.
- Excessive icon usage.
- Inconsistent typography.
- Overcrowded layouts.
- Generic SaaS dashboard aesthetics.
- Stock illustrations that conflict with agricultural photography.

## 13. Implementation Standards

Use reusable design tokens instead of scattering hardcoded values throughout the stylesheets.

Suggested CSS foundation:

```css
:root {
  /* Colors */
  --color-primary: #075C32;
  --color-primary-dark: #064526;
  --color-accent: #146B3A;
  --color-sage: #8DAA79;

  --color-background: #F7F7F5;
  --color-surface: #FFFFFF;
  --color-text: #111111;
  --color-text-secondary: #737373;

  /* Typography */
  --font-body: sans-serif;

  --text-hero: clamp(2.75rem, 5vw, 5rem);
  --text-section: clamp(2rem, 3.5vw, 3.5rem);
  --text-body: 1.125rem;

  /* Layout */
  --container-width: 1280px;
  --page-padding: clamp(1.25rem, 4vw, 4rem);

  /* Spacing */
  --section-spacing: clamp(5rem, 10vw, 9rem);

  /* Shape */
  --radius-small: 0.375rem;
  --radius-medium: 0.75rem;
  --radius-pill: 999px;

  /* Motion */
  --transition-default: 200ms ease;
}
```

These are initial implementation tokens and should be refined during visual development.

---

## 14. Final Design Rule

Every new section or component must answer these questions:

1. Does it follow the established typography hierarchy?
2. Does it use the approved color palette?
3. Does it maintain sufficient whitespace?
4. Does its imagery support the agricultural identity?
5. Does it avoid unnecessary decoration?
6. Does it remain consistent with the overall website?
7. Does it work across desktop, tablet, and mobile?

**The objective is not to make every section look identical. It is to make every section feel like it belongs to the same website.**

**End of Design Ruleset.**