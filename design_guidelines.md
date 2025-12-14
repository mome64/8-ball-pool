# Design Guidelines: Professional 2D Pool Game

## Design Approach

**Reference-Based Approach**: Drawing inspiration from classic pool games (8 Ball Pool, Pure Pool) combined with modern gaming UI patterns from casual web games. The aesthetic balances nostalgic pool hall atmosphere with clean, contemporary interface design.

## Core Design Principles

1. **Visual Clarity First**: Game elements must be immediately readable; UI should never obstruct gameplay
2. **Classic Meets Modern**: Traditional pool aesthetics with streamlined digital interface
3. **Responsive Game Canvas**: Optimal viewing on all devices while maintaining aspect ratio
4. **Minimal Distraction**: UI elements fade into background during active gameplay

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 8, and 16 for consistent rhythm (p-2, m-4, gap-8, py-16)

**Game Layout Structure**:
- Full-viewport canvas-centered design (w-full min-h-screen)
- Game board: Maximum 85vh height, centered with max-w-6xl container
- Side panels: Fixed width 280px for score/info on desktop (lg:), stacked on mobile
- Controls overlay: Positioned absolutely, bottom-aligned with backdrop-blur

## Typography

**Font Selection**: 
- Primary: 'Inter' or 'DM Sans' for UI elements (clean, modern sans-serif)
- Accent: 'Bebas Neue' or 'Oswald' for titles and scores (bold, sporty feel)

**Type Scale**:
- Game Title: text-4xl to text-5xl, font-bold, tracking-tight
- Player Names: text-xl, font-semibold
- Score Display: text-6xl, font-bold (large numerical emphasis)
- Game Status: text-lg, font-medium
- Instructions: text-sm, font-normal
- Button Text: text-base, font-semibold

## Component Library

### Game Canvas Area
- Canvas container with rounded-2xl border treatment
- Maintains 16:9 or 2:1 aspect ratio
- Shadow-2xl for depth separation from background
- Surrounded by padding (p-8 on desktop, p-4 mobile)

### Control Panel (Bottom Overlay)
- Fixed height 120px, full-width
- Backdrop blur effect (backdrop-blur-md)
- Contains: power meter, shot indicator, current player display
- Rounded top corners (rounded-t-3xl)
- Padding: px-8 py-4

### Score Panel (Side/Top)
- Grid layout for player stats: 2-column on mobile (grid-cols-2), single column on desktop
- Ball count indicators with icon representations
- Current turn indicator with visual prominence (ring treatment)
- Spacing between elements: space-y-4

### Power Meter
- Horizontal slider/bar design, width 200-300px
- Segmented visual (5-7 segments showing power levels)
- Height: h-3 for bar, larger hit target (h-8 minimum)
- Positioned within control panel with clear labeling

### Cue Aiming System
- Visual guide line extending from cue ball (dashed stroke pattern)
- Directional arrow at trajectory endpoint
- Draggable control point with ring indicator
- No background overlay - integrated into canvas

### Game State Notifications
- Toast-style messages appearing top-center
- Duration: 2-3 seconds auto-dismiss
- Types: Turn change, foul, scratch, game won
- Padding: px-6 py-3, rounded-full

### Ball Indicators
- Small circular icons (w-8 h-8) representing each ball type
- Grid display in score panel (grid-cols-7 gap-1)
- Opacity treatment for potted balls (opacity-30)

### Action Buttons
- Primary: "New Game", "Reset" - Large touch targets (min-h-12, px-8)
- Secondary: "Rules", "Settings" - Icon-only on mobile, icon+text on desktop
- Positioned: Top-right corner of game container
- Gap between buttons: gap-2

## Navigation & Controls

**Top Bar** (if needed):
- Minimal height (h-16)
- Contains: Logo/title (left), action buttons (right)
- Sticky positioning optional for mobile

**Game Controls**:
- Mouse/touch drag for aiming (primary interaction)
- Click/tap power meter or auto-charge system
- Spacebar/button for shot execution (desktop/mobile respectively)

## Responsive Behavior

**Desktop (lg:)**: 
- Side-by-side layout: game canvas (70%) + score panel (30%)
- Control panel spans full width below canvas

**Tablet (md:)**:
- Stacked layout: score panel above, canvas center, controls below
- Canvas scales to fill available width

**Mobile (base)**:
- Vertical stack: condensed score (grid-cols-2), canvas, controls
- Touch-optimized control sizes (minimum 44px tap targets)

## Animation Guidelines

**Minimal, Purposeful Motion**:
- Ball rolling: CSS transform for smooth movement
- Cue stick: Subtle pull-back animation on power charge
- UI transitions: 200ms duration for state changes
- Avoid: Excessive particle effects, screen shake, decorative animations

## Images

**Hero/Header Image**: None - game canvas is the hero element

**Background Texture**: 
- Subtle wood grain or felt texture pattern as page background
- Low opacity (10-20%), non-distracting
- Tiled seamlessly

**In-Game Assets**:
- Pool table felt texture rendered on canvas
- Wood grain for table rails
- Ball textures with realistic shading (rendered programmatically or sprite sheet)

## Accessibility

- High contrast between UI text and backgrounds
- Focus indicators on all interactive elements (ring-2 ring-offset-2)
- Keyboard controls for aiming/shooting (arrow keys + space)
- Screen reader announcements for game state changes
- Minimum touch target size: 44x44px

## Unique Design Elements

**Turn Indicator**: Animated border pulse on current player's score panel (animate-pulse with reduced opacity range)

**Pocket Visual**: Corner indicators on canvas showing successful pockets (fade-in/fade-out animation)

**Shot Preview**: Ghost ball showing expected position after contact

**Table Perspective**: Slight isometric angle or top-down view (choose based on gameplay clarity)

This design creates an immersive, professional pool game experience that prioritizes gameplay while maintaining visual polish and intuitive controls.