# AccessFlow v40 Mobile Stabilization Notes

## Current maintenance reference — December 2026

Earlier notes are historical. Baseline 9398cd8 completed 726 geometry audits without overflow. Preserve narrow layouts, focus visibility, larger touch targets, reduced choices and text-only modes.

---


## Current mobile strategy

- Student Mode uses grouped/collapsible panels.
- New v31-v39 tools are not placed directly in the primary schedule.
- Small screens get `student-mobile-quick-nav`.
- Large touch mode can be applied by feature preset.
- Presets reduce the need to expose every feature for every student.

## Main mobile risk

The app is feature-rich. The biggest mobile risk is cognitive load, not pure responsiveness.

## v40 mitigation

v40 adds broad feature presets and a staff feature map so staff can configure the interface for the actual student/client instead of leaving every tool visible.
