# High-End Scroll-Driven Animation Component Prompt

## Task Overview
Create a premium scroll-driven animation section using video frames with canvas rendering, GSAP ScrollTrigger pinning, and smooth text overlays.

## Technical Requirements

### Core Features
- **Frame Extraction**: Extract frames from video file and pre-load as images (no MP4 playback)
- **Canvas Rendering**: Use HTML5 canvas for frame-by-frame rendering based on scroll progress
- **Smooth Scroll**: Implement GSAP ScrollTrigger with pinned section
- **Text Overlays**: 3 distinct text sections with fade animations at specific scroll intervals (20%, 50%, 80%)
- **Gradient Masks**: Smooth blending with adjacent sections
- **Full-Screen Display**: Object-fit cover behavior with responsive sizing

### Architecture Pattern (CRITICAL)

#### Dual-Container System
```tsx
// Outer container - provides scroll space
<div ref={containerRef} className="relative w-full bg-black" style={{ height: '300vh' }}>
  {/* Inner container - gets pinned */}
  <div ref={sectionRef} className="sticky top-0 left-0 w-full h-screen overflow-hidden">
    {/* All animation content here */}
  </div>
</div>
```

#### Key Architecture Rules
1. **Container Ref**: Controls scroll height (`300vh`), no `overflow-hidden`
2. **Section Ref**: Gets pinned (`sticky top-0`), has `h-screen` + `overflow-hidden`
3. **GSAP Target**: Always target `sectionRef.current` for pinning
4. **pinSpacing**: Set to `false` to eliminate black space

### GSAP Configuration
```tsx
const scrollTrigger = ScrollTrigger.create({
  trigger: sectionRef.current, // NOT containerRef
  start: 'top top',
  end: '+=300%', // Dynamic scroll distance
  scrub: 0.5, // Responsive scroll speed
  pin: true,
  pinSpacing: false, // Critical for no black space
  onUpdate: (self) => {
    const progress = self.progress;
    const frameIndex = Math.floor(progress * (frames.length - 1));
    setCurrentFrame(frameIndex);
  }
});
```

### Canvas Rendering Logic
```tsx
// Viewport-based sizing with resize listener
const updateCanvasSize = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
};

// True object-fit cover behavior
const scale = Math.max(canvas.width / frame.width, canvas.height / frame.height);
const drawWidth = frame.width * scale;
const drawHeight = frame.height * scale;
const offsetX = (canvas.width - drawWidth) / 2;
const offsetY = (canvas.height - drawHeight) / 2;

ctx.drawImage(frame, offsetX, offsetY, drawWidth, drawHeight);
```

### Text Overlay Animation (CRITICAL - Prevent Dual Pinning Issues)

#### PROBLEM: Dual Pinning System
Never use both CSS `sticky` positioning AND GSAP `pin: true` simultaneously. This causes:
- Incorrect scroll distance calculations
- Text appearing at wrong positions or not appearing at all
- Overlapping animations and conflicts

#### SOLUTION: Single GSAP Pinning System

**1. JSX Structure:**
```tsx
// Outer container - provides scroll space
<div ref={containerRef} className="relative w-full bg-black" style={{ height: '200vh' }}>
  {/* Inner container - gets pinned by GSAP ONLY */}
  <div ref={sectionRef} className="relative w-full h-screen overflow-hidden">
    {/* All animation content here */}
  </div>
</div>
```

**2. GSAP Configuration:**
```tsx
const mainTrigger = ScrollTrigger.create({
  trigger: containerRef.current, // Use containerRef as trigger
  start: "top top",
  end: "bottom bottom",
  pin: sectionRef.current, // Pin sectionRef with GSAP
  scrub: 0.5,
  onUpdate: (self) => {
    const progress = self.progress;
    const frameIndex = Math.floor(progress * (frames.length - 1));
    setCurrentFrame(frameIndex);

    // Text control based on progress (most reliable method)
    textOverlays.forEach((overlay) => {
      const element = document.querySelector(`.text-overlay-${overlay.id}`) as HTMLElement;
      if (!element) return;

      const start = overlay.position;
      const end = overlay.position + 0.25; // Text visibility duration

      if (progress >= start && progress <= end) {
        element.style.opacity = "1";
        element.style.visibility = "visible";
        element.style.transform = "translate(-50%, -50%) translateY(0px)";
      } else {
        element.style.opacity = "0";
        element.style.visibility = "hidden";
        element.style.transform = "translate(-50%, -50%) translateY(20px)";
      }
    });
  }
});
```

**3. Text Overlay CSS:**
```tsx
<div
  key={overlay.id}
  className={`text-overlay-${overlay.id} absolute opacity-0 invisible transition-all duration-500`}
  style={{ 
    top: '50%', 
    left: '50%', 
    transform: 'translate(-50%, -50%)',
    zIndex: 50 
  }}
>
  <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 text-center drop-shadow-2xl">
    {overlay.title}
  </h2>
  <p className="text-2xl md:text-3xl text-white/80 text-center max-w-2xl drop-shadow-lg">
    {overlay.text}
  </p>
</div>
```

#### Key Rules:
1. **NEVER** use CSS `sticky` with GSAP `pin: true`
2. **ALWAYS** use `containerRef` as trigger, `sectionRef` as pin target
3. **USE** progress-based text control for perfect synchronization
4. **AVOID** multiple GSAP timelines for text (use single onUpdate)

### Styling Requirements
- **Gradient Masks**: `h-40` height, `from-black via-black/40 to-transparent`
- **Typography**: Large titles (`text-5xl md:text-7xl`), subtitles (`text-2xl md:text-3xl`)
- **Drop Shadows**: `drop-shadow-2xl` for titles, `drop-shadow-lg` for text
- **Progress Indicators**: Smooth transitions with `duration-500`

### Implementation Steps
1. Create component with dual refs (`containerRef`, `sectionRef`)
2. Extract frames from video using canvas element
3. Setup GSAP ScrollTrigger with dual-container architecture
4. Implement canvas rendering with viewport sizing
5. Add text overlays with GSAP animations
6. Apply gradient masks and progress indicators
7. Position component in page layout

### Critical Solutions Applied
- **Black Space Fix**: `pinSpacing: false` + dual-container system
- **Text Overlay Issues**: Single GSAP pinning system + progress-based control
- **Dual Pinning Prevention**: Never use CSS `sticky` with GSAP `pin: true`
- **Sizing Issues**: Separate scroll container from content container
- **Responsive Design**: Window resize listener + viewport-based canvas
- **Performance**: Frame pre-loading + efficient canvas rendering

### Dependencies
- GSAP with ScrollTrigger plugin
- React hooks (useRef, useEffect, useState)
- TypeScript interfaces for type safety

### File Structure
```
src/components/ScrollVideoAnimation.tsx
public/[video-file].mp4
```

This prompt ensures consistent implementation of all technical solutions and prevents common issues like black space, sizing conflicts, text overlay positioning problems, dual pinning conflicts, and performance issues.
