# Accessibility audit: PDF editor and form field designer

Scope: the annotation editor behind Edit PDF, Add Text, Highlight, the shape
tools, Whiteout, Sticky Notes and the other Edit tools
(`src/features/tools/edit/`), and the form field designer behind the six
"Add … field" tools plus the signature placer
(`src/features/tools/forms/components/`).

**Method: code audit only.** No browser, axe, Lighthouse or screen reader was
run. "Fixed" below means the code now does the right thing as read and as
type-checked, linted and unit-tested; it does not mean it was heard in a
screen reader. What still needs a person with a browser is listed under
[Not verified](#not-verified), with a [test script](#manual-test-script).

## Key bindings

| Keys | Action |
|---|---|
| Tab / Shift+Tab | With focus on the page: next / previous object in reading order (top to bottom, left to right). Focusing an object selects it. After the last object Tab leaves the page. |
| Enter | On the page: add the active tool's object in the middle of the visible part of the page. On a text box or note: edit its text. |
| Arrow keys | Move the selected object 1 pt. Shift: 10 pt. |
| Alt (Option) + Arrow keys | Resize 1 pt; Right/Down grow, Left/Up shrink; the top-left corner stays put. Shift: 10 pt. |
| Delete / Backspace | Remove the selected object. Ignored on key auto-repeat. |
| Escape | Deselect and return focus to the page; in a text box or note, finish typing. |
| Ctrl/Cmd+Enter | Finish typing in a text box. |
| Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y | Undo / redo (editor only; unchanged). |
| Left / Right / Home / End | Move along the editor toolbar (one Tab stop). |
| Single letters (V, T, R, …) | Switch editor tool (unchanged; listed in each tool's tooltip). |

Why Alt for resizing: Ctrl+Arrow belongs to macOS (Mission Control, Spaces)
and Cmd+Arrow to browser history and scrolling; a page cannot override either.
Alt+Left/Right is "Back/Forward" on Windows and Linux, so resizing only
applies while focus is on the page **and** an object is selected; otherwise the
browser keeps the key. Ctrl and Cmd combinations are never handled, so
VoiceOver's Ctrl+Option+Arrow passes through.

None of these fire while focus is in an `input`, `textarea`, `select` or
contenteditable element.

## Checklist

Status: **Fixed** = was a problem, changed in code. **OK** = audited, no
change needed. **Partial** / **Open** = see the note.

### Editor toolbar (`Toolbar.tsx`)

| # | Item | Before | Now |
|---|---|---|---|
| 1 | Icon-only tool buttons have names | OK (`aria-label`) | OK |
| 2 | Active tool exposed | OK (`aria-pressed`) | OK |
| 3 | Visible focus | OK (`focus-visible:ring-2 ring-violet`) | OK |
| 4 | Toolbar is one Tab stop | Fail: up to 19 Tab stops | Fixed: roving `tabindex`; the stop is the active tool |
| 5 | Undo / Redo reachable when unavailable | Fail: `disabled` removed them and dropped focus when one became unavailable | Fixed: `aria-disabled`, still focusable |
| 6 | Shortcuts exposed to assistive tech | Fail: tooltip only | Fixed: `aria-keyshortcuts` |
| 7 | Arrow keys in the toolbar also moved the selected object | Fail | Fixed |

### Editor page (`EditorCanvas.tsx`, `PdfEditor.tsx`, `core/PageViewer.tsx`)

| # | Item | Before | Now |
|---|---|---|---|
| 8 | Page canvas has a label | Fail: `aria-hidden` | Fixed: `role="img"`, "Page 2 of 7" (all tools using `PageViewer`) |
| 9 | Page is focusable, labelled, with visible focus | Fail: not focusable | Fixed: `role="application"`, "Page 2 of 7, editing area", description of the keys, focus ring |
| 10 | Objects are focusable with role and name | Fail: SVG shapes only | Fixed: one button per object laid over it, e.g. "Text box: Invoice total, 2 of 5"; it ignores the pointer so mouse and touch are unaffected |
| 11 | Selection exposed | Fail: dashed outline only | Fixed: `aria-pressed` on the object; focus selects |
| 12 | Tab order between objects | Fail: none | Fixed: reading order, no wrap, no trap |
| 13 | Place an object without a pointer | Fail | Fixed for text, image, rectangle, ellipse, line, arrow, whiteout, sticky note, comment. Partial for markup and polygon, not possible for freehand (below) |
| 14 | Move without a pointer | Partial: arrows nudged by screen pixels, also while a toolbar button had focus | Fixed: points, Shift = 10, stops at the page edge |
| 15 | Resize without a pointer | Fail | Fixed: Alt+Arrows through the same resize function as the handles |
| 16 | Delete / deselect | OK (Delete, Escape) | Fixed: focus moves to the next object or the page instead of being lost |
| 17 | Edit a text box's content without a pointer | Fail: double-click only | Fixed: Enter on the text box; Escape or Ctrl/Cmd+Enter returns focus to it |
| 18 | Edit a note without a pointer | Fail: popup not reachable in order | Fixed: Enter on the note focuses its text; Escape returns |
| 19 | Shortcuts never fire while typing | OK | OK (one shared, tested check) |
| 20 | Changes announced | Fail: no live region | Fixed: polite region; added, deleted, duplicated, moved, resized, undo/redo, page change, tool change by letter. Move/resize speak once the key is released (500 ms) |
| 21 | Shortcut help is discoverable | Fail | Fixed: "Keyboard shortcuts" button under the toolbar |
| 22 | Undo/redo of keyboard edits | n/a | Fixed: a burst of arrow presses is one undo step, like one drag |
| 23 | Focus lost after Delete in the properties or comments panel | Fail | Fixed: focus goes to the page |
| 24 | Loading spinner has text | Partial: `aria-label` on an SVG | Fixed: `role="status"` with text |
| 25 | Page / zoom controls labelled, focus visible | OK | OK |
| 26 | Selected comment in the side list | Fail: colour only | Fixed: `aria-current` |
| 27 | Properties panel controls labelled | OK | OK |

Known limits in the editor:

- **Freehand draw / pen: Open.** There is no keyboard way to draw a stroke.
  Enter with these tools says so and points to the line and shape tools.
- **Eraser: by design.** From the keyboard, Tab to an object and press Delete.
- **Polygon: Partial.** Enter adds a regular pentagon that can be moved and
  resized; individual corners cannot be placed or edited from the keyboard.
- **Highlight / underline / strikethrough: Partial.** Enter marks about 160 pt
  across the middle of the visible page, snapping to a line of text if one is
  there. It can then be moved and, if it is a single line, resized, but moving
  it does not re-snap to text, and there is no way to choose a text range from
  the keyboard. Multi-line markup made by dragging cannot be resized.
- **Notes** have a fixed icon size; Alt+Arrows announce that they can't be
  resized.
- Keyboard moves stop at the page edge. Dragging still allows moving partly
  off the page, as before.
- Arrow-key steps changed from 1 / 10 screen pixels to 1 / 10 points, so a
  step is the same at every zoom level.
- With the mouse, arrow keys still move the selection when focus is elsewhere
  (as before), except inside the toolbar.

### Form field designer (`BoxOverlay.tsx`, `FormDesigner.tsx`, `SignatureTool.tsx`)

| # | Item | Before | Now |
|---|---|---|---|
| 28 | Page overlay focusable, labelled, visible focus | OK, but the label was a sentence of instructions | Fixed: "Form layout, page 2 of 7" plus a description |
| 29 | Fields focusable with role and name | Fail | Fixed: "Text field: text_1, 1 of 3" |
| 30 | Selection exposed | Fail: colour and handles only | Fixed: `aria-pressed`; focus selects |
| 31 | Tab between fields | Fail | Fixed: reading order, no trap |
| 32 | Place a field without a pointer | Fail | Fixed: Enter, middle of the visible page, offset if one is already there |
| 33 | Move | OK (arrows, Shift) | OK, now through the same function as dragging |
| 34 | Resize | Fail | Fixed: Alt+Arrows; aspect-locked boxes (signature) stay proportional |
| 35 | Delete / deselect | Partial: Delete only, focus lost | Fixed: Escape deselects; focus moves to the next field or the page |
| 36 | Announcements | Fail | Fixed: added, deleted, moved, resized, page change |
| 37 | Shortcut help | Fail | Fixed: "Keyboard shortcuts" button in the Field type panel |
| 38 | "Date format", "Selected by default", "Font size" labels tied to their inputs | Fail | Fixed |
| 39 | Selected row in the field list | Fail: font weight only | Fixed: `aria-current` |
| 40 | Prev / Next page buttons | Partial: read as "‹ Prev" | Fixed: `aria-label` |
| 41 | Focus styles on list and Delete buttons | Browser default | Fixed: project focus ring |
| 42 | Field type picker has a group name | Fail | **Open**: `SegmentedControl` is a shared component outside this change; its buttons are labelled and expose `aria-pressed`, but the group is unnamed |

Not covered: Fill PDF Forms, Add Initials and the signature drawing pad are
separate tools and were not audited here. The signature *placement* step
shares the overlay, so it gets items 28–36.

## Not verified

These need a browser and, where noted, a screen reader:

1. What NVDA, JAWS, VoiceOver and TalkBack actually say for the page
   (`role="application"`), the object buttons and the live region, and
   whether they switch to focus mode on the page so arrow keys reach it.
2. That the live region is not too chatty when drawing many strokes with a
   pen (each stroke announces "added").
3. Focus ring visibility and contrast on the page and on objects, at each
   zoom level and against dark page content.
4. Alt+Arrow on Windows and Linux in Chrome, Firefox and Edge: that it
   resizes when an object is selected and does not navigate back.
5. Option+Arrow on macOS Safari, and that VoiceOver's own keys still work.
6. That Tab leaves the page after the last object in every browser, and
   Shift+Tab from the first object lands on the page.
7. Focus moving to a new object after Enter, after typing a text box, and
   after picking an image file (the file dialog returns focus on its own
   schedule).
8. Touch and mouse: dragging, resizing, drawing and double-click editing
   behave exactly as before (the object buttons ignore the pointer, but this
   was not exercised).
9. The object buttons under mobile screen readers' explore-by-touch.
10. Rotated pages (/Rotate 90, 180, 270): keyboard move and resize
    directions. They reuse the pointer code, which handles rotation, but
    were not run.
11. Colour contrast in general: no contrast measurements were made.
12. That the decorative lucide icons inside buttons are hidden from
    assistive tech in the installed version (assumed from the library's
    default; explicit `aria-hidden` was added where this change touched
    them).

## Manual test script

Keyboard only, in Edit PDF with a multi-page PDF loaded. Repeat steps 3–12
with a screen reader on.

1. Tab to the toolbar. Expect one stop, on the active tool. Left/Right move
   between tools; Home/End jump to the ends. Tab again leaves the toolbar.
2. Press Enter on "Keyboard shortcuts". Expect the list to open.
3. Press R (Rectangle). Tab to the page. Expect a focus ring around the page
   and "Page 1 of N, editing area".
4. Press Enter. Expect a rectangle in the middle of the page, focus on it,
   and "Rectangle added on page 1".
5. Hold Right for a second, release. Expect the rectangle to move and one
   announcement, "Moved to X, Y points". Shift+Right moves 10 pt.
6. Alt+Right, Alt+Down. Expect it to grow and "Resized to W by H points".
   Alt+Left / Alt+Up shrink it. Check the browser does not go back.
7. Ctrl/Cmd+Z. Expect the last burst of presses (the resize) undone as one
   step; again undoes the move.
8. Press T, then Escape (focus returns to the page), then Enter. Type
   "Invoice total", press Escape. Expect focus on "Text box: Invoice total".
   Press Enter, edit, Ctrl/Cmd+Enter.
9. Press Escape, then Tab repeatedly. Expect objects in reading order, then
   focus leaving the page. Shift+Tab walks back to the page. No trap in
   either direction.
10. On an object, press Delete. Expect "… deleted" and focus on the next
    object (or the page). Hold Delete: nothing more is removed.
11. Press Escape on an object. Expect the selection to clear and focus on the
    page.
12. Press N, then Enter with focus on the page. Expect a sticky note with its text
    focused. Type, press Escape, expect focus on the note; Enter reopens it.
13. Click in a properties field (for example Size) and press arrow keys,
    Backspace and letters. Expect them to edit the field only.
14. With a mouse: drag, resize by handle, double-click text, draw with the
    pen. Expect no change from before.

Form designer (Add Text Field):

15. Tab to the page ("Form layout, page 1 of N"). Enter adds a field in the
    middle and focuses it ("Text field: text_1 added on page 1").
16. Arrows move, Alt+Arrows resize, both announced once after release.
17. Press Escape (focus returns to the page), then Enter again. Expect a second field offset from the
    first. Tab moves between them; Tab after the last leaves the page.
18. Delete removes the focused field and moves focus on. Escape deselects.
19. Delete a field from the list below the page. Expect focus on the page.
20. Upload/Draw Signature, "Place it": focus the page; arrows move the
    signature, Alt+Arrows resize it proportionally, Enter centres it.
