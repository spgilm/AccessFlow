# AccessFlow v33 Mobile Polish Notes

## Current maintenance reference — December 2026

Earlier notes are historical. Current illustrated navigation, text/spacing preferences, native controls and progressive disclosure are described in ../development/CURRENT_SYSTEM.md. CSS cascade is split without changing rule order. Geometry does not replace visual or participant review.

---


## Added in v33

Student Mode now includes a small-screen quick navigation bar:

```txt
student-mobile-quick-nav
```

It appears on narrow screens and mirrors the available Student Mode tabs.

## Design intent

- Keep phone navigation reachable.
- Avoid adding more visual load to desktop/tablet layouts.
- Respect Student Mode presets and display settings.
- Preserve the existing grouped/minimal panel system.

## Still needs real-device testing

- Android Chrome
- iPhone Safari
- tablet portrait
- tablet landscape
- switch/keyboard navigation
- read-aloud mode
