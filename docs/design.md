# Design system

### 3. WEBSITE DESIGN AND USER EXPERIENCE

Create a visually impressive, professional website with an Indian cultural identity and modern healthcare-inspired aesthetics.

**Design Theme**

- Clean, welcoming, premium interface
- Soft cream, saffron, teal, royal blue, and subtle gold accents
- Modern typography with support for Indian scripts
- Carefully designed cultural illustrations
- Subtle Indian-inspired patterns
- Smooth transitions between sections
- Accessible color contrast
- Dark and light modes
- Responsive layouts
- Consistent spacing and component styling

Avoid excessive animation, distracting backgrounds, and complex navigation.

**Landing Page**

Develop a polished landing page containing:

1. Professional navigation bar
2. Animated hero section
3. Introduction to Cognitive Care
4. Interactive 2D/3D game preview
5. Cognitive skill categories
6. AI personalization explanation
7. Indian culture gaming showcase
8. Multilingual accessibility showcase
9. Memory assistance features
10. How the platform works
11. Privacy and safety information
12. FAQ section
13. Professional footer

Use subtle 3D elements and parallax effects on the landing page without sacrificing performance.

**Accessibility Requirements**

- Large readable text
- Adjustable font size
- High-contrast mode
- Large interactive buttons
- Keyboard navigation
- Screen-reader compatibility
- Audio instructions
- Optional voice guidance
- Reduced-motion setting
- Simple game controls
- Error-tolerant interactions
- Adjustable game speed
- Clear progress indicators
- Pause and resume controls
- No unnecessary time pressure
- Accessible alternatives for drag-and-drop interactions

Accessibility must be integrated into all pages and games.

---
## Proposed design tokens
Cream #FFF8ED, ink #172B35, teal #176B68, saffron #C76B16, royal blue #254B91, gold #B58B38. Use ink on cream and white on dark teal; verify WCAG AA contrast for actual combinations. Use Noto Sans and appropriate Noto Indic script families. Base 18px, headings 24–40px, spacing 4/8/16/24/32px, controls at least 44px. Breakpoints 640/768/1024/1280px. Mobile single column, desktop sidebar and content. Provide visible focus, text labels, reduced motion and no color-only feedback.
## Game screen pattern
Instruction panel → difficulty selection → play area → pause/help → result summary. Preserve progress on pause; provide keyboard and touch equivalents, optional sound and clear exit. Use low graphics mode and non-WebGL alternative where feasible. Avoid stereotyped or religiously insensitive artwork; license all assets.
