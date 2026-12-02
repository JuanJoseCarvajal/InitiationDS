# Usage playbook: text-inputs-forms

Archetype playbook for the data-entry family: free-text fields, multiline fields, numeric steppers, segmented code entry, masked secrets, search fields, file upload, and the form container that composes them. Derived from two anonymized public design systems (**reference system A** and **reference system B**); all rules are paraphrased and generalized per `usage-layer-patterns.md`. Apply it to any target design system by mapping its component names and props to the generic concepts below.

---

## Scope

### Generic components covered

| Generic component | Role | Common DS names |
|---|---|---|
| text-input | Single-line free text entry | TextField, Input, TextInput, FormField |
| textarea | Multiline / long-form text entry | TextArea, MultilineInput |
| number-input | Numeric value with increment/decrement controls | NumberInput, Stepper, Spinner, NumberField |
| pin-input | Short fixed-length code split into character slots | PinInput, CodeInput, OTPInput, VerificationCode |
| password-input | Masked text entry with visibility toggle | PasswordField, SecureInput, secret/secure modifier |
| search | Keyword query field with clear affordance | Search, SearchInput, SearchBar |
| file-uploader | Upload/attach one or more files with per-file status | FileUploader, Upload, Attachment, Dropzone (composite) |
| drag-and-drop-zone | Drop target sub-variant of the uploader (web only) | Dropzone, DragArea |
| file-list-item / media-item | Representation of an uploaded file (metadata-first vs preview-first) | FileItem, UploadedFile, MediaCard, Thumbnail |
| form | Container grouping related input controls with header and action footer | Form, FormLayout, FieldGroup |
| character-counter | Live count of characters/words against a limit | CharacterCounter, max-length indicator |

### How to recognize membership in a target DS

A component belongs to this family if any of the following holds:

- **By name:** its name contains input, field, text, textarea, number, stepper, pin, code, otp, password, search, upload, file, dropzone, or form.
- **By props:** it exposes concepts like value/defaultValue plus onChange, placeholder, label, helper/hint/description text, error/invalid state, required/optional marking, disabled and read-only, masking/secure, min/max, maxLength, accepted file types, or a visibility toggle.
- **By role:** it collects user-provided data that is submitted with a form (ARIA roles textbox, searchbox, spinbutton; or it orchestrates file selection and upload progress).
- **By anatomy:** it is built from the canonical field anatomy — persistent label, input container, optional leading/trailing enhancers (icons, actions), helper text below, and a validation message slot that replaces the helper text.

Reference system A documents the base text field as the root from which textarea, search, pin entry, and other specialized fields derive as prefabricated configurations. Expect the same derivation hierarchy in most target systems: rules written here against the base field cascade to its derivatives unless overridden.

---

## Decision model

### When to use each component

- **text-input** — the value is unique and unpredictable (cannot be enumerated as options), or the user can type a memorized value faster than selecting it with a heavier control. Canonical scenarios: personal data, search, message composition, credentials, general form filling.
- **textarea** — the expected entry exceeds a few words and will span multiple lines (long-form). Both reference systems converge on this rule (strong).
- **number-input** — the user enters a numeric value and adjusts it in small increments with few clicks, or adjusts relative to the current value without knowing the exact target.
- **pin-input** — the user enters a short character string to authenticate, access an account, or authorize a sensitive action. Code length must be 4–8 characters; outside that range, use a different entry pattern.
- **password-input** — the value is a password or sensitive secret that must not stay visible on screen; characters are masked while typing, with a visibility toggle.
- **search** — the user locates content by keywords across a large or complex dataset; it can operate at global (whole product), page, or component scope, and may also act as a filter.
- **file-uploader** — the user uploads or attaches one or more files (receipts, images, documents); per-file progress and status are mandatory (strong, both systems).
- **drag-and-drop-zone** — web only, when dropping files directly accelerates the flow; always paired with a click/button path.
- **form** — group related input controls that the user fills or configures. Anatomy: optional header (title + description), body of fields, footer with actions (submit/cancel).

### When not to use (with redirects)

- Do not use a text-input when the user can only pick from a predefined list — use a select, dropdown, or radio group instead (selection controls prevent typos and normalize data).
- Do not use a single-line field for long-form entry — use a textarea instead; vertical overflow in a one-line field should be exceptional.
- Do not use a number-input for large value jumps (e.g., 1 → 30) — use a slider instead (too many stepper clicks).
- Do not use a number-input for continuous wide-range variables such as prices or heights — use a text-input instead (discrete stepping adds no value; typing is faster).
- Do not add search over a small or simple dataset visible in one view — keep the content directly navigable instead.
- Do not use drag-and-drop on mobile platforms — use a button-based file-uploader instead (the OS file-drag gesture does not exist on mobile).

### X vs Y comparison tables

| Criterion | text-input | textarea |
|---|---|---|
| Expected length | A few words, predictable | More than a few words, long-form |
| Lines | One | Multiple |
| Height | Fixed | Resizable (resize handle, no maximum) |

| Criterion | number-input | slider | text-input (numeric) |
|---|---|---|---|
| Change magnitude | Small increments | Large sweeps across a range | Exact arbitrary value |
| Value nature | Discrete steps | Bounded range | Continuous, wide range (price, height) |
| Effort | Few clicks | One gesture | Direct typing |

| Criterion | text-input | select / dropdown / radio group |
|---|---|---|
| Value predictability | Unique, unenumerable | Finite predefined list |
| Data quality | Free text, may contain typos | Normalized values |
| Speed | Fast for memorized data | Fast for short option lists |

| Capability | disabled | read-only |
|---|---|---|
| Focusable | No | Yes |
| In Tab order | No | Yes |
| Value submitted | No | Yes |

| Criterion | input validation (error/success) | field validation (incomplete/complete) |
|---|---|---|
| What is validated | The content/format of the value | Whether the field has been filled |
| When | Continuously, while typing | On completion check, content-agnostic |

| Criterion | pin-input masked | pin-input unmasked |
|---|---|---|
| Data sensitivity | Sensitive/private (bank account, card PIN) | Non-sensitive |
| Visual verification need | Low priority | High (e.g., transcribing a dictated code) |

| Criterion | uploader with button | uploader with drag-and-drop |
|---|---|---|
| Platform | Any; the only valid option on mobile | Web only |
| Interaction | Click to browse | Drop files directly; click path still required |

| Capability | media-item (preview-first) | file-list-item with artwork (metadata-first) |
|---|---|---|
| Shows file name | No | Yes |
| Flexible preview size | Yes | No (fixed) |
| Labeled status | No | Yes |
| Multiple actions | No | Yes |

| Criterion | search | navigation / visible content |
|---|---|---|
| Dataset | Large or complex | Small, simple, fits one view |
| Locating effort | Keyword query beats browsing | Browsing is trivial |

### Decision tree (textual)

```
Need to collect data from the user?
├─ Values come from a finite predefined list? → select / dropdown / radio group (NOT this family)
├─ Value is a file?
│  ├─ Mobile platform → file-uploader with buttons
│  └─ Web → file-uploader; add drag-and-drop zone only if dropping speeds the flow
│     (always keep the button path)
├─ Value is numeric?
│  ├─ Small discrete adjustments, few clicks → number-input
│  ├─ Large jumps across a bounded range → slider (NOT this family)
│  └─ Continuous / wide range (price, height) → text-input
├─ Value is a short auth/verification code (4–8 chars)?
│  ├─ Sensitive (banking, card PIN) → pin-input, masked
│  └─ Non-sensitive, clarity matters → pin-input, unmasked
├─ Value is a password or secret → password-input (masked + visibility toggle)
├─ User is querying a large/complex dataset by keywords → search
│  └─ Dataset small and visible in one view → plain navigation instead
├─ Free text, more than a few words / multiple lines → textarea
└─ Free text, single short line → text-input
Grouping several of the above → form container (header? + fields + action footer)
```

---

## Variant and size selection

Write these against concepts; map them to whatever variant/size/style props the target DS exposes.

### Line variant (text entry)

| Option | Use when |
|---|---|
| Single-line | Entry is one short line of text |
| Multiline (textarea) | Entry exceeds a few words and spans lines |

### Size (shared scale across text-input, number-input, search, uploader button)

| Size | Typical height | Use when |
|---|---|---|
| Small | ~32px | Constrained space; dense or complex forms |
| Medium (default) | ~40px | Standard choice; most used |
| Large | ~48px | Simple forms, a standalone hero field, or global search with ample space |

Map to the target DS's own size tokens; the principle is a three-step scale with medium as default, small for density, large for prominence.

### Style axis: default vs fluid (productive vs expressive)

| Concept | Default style | Fluid style |
|---|---|---|
| Label position | Outside/above the field | Inside the field |
| Vertical spacing between form components | ~32px | 0 (components abut) |
| Tone | Productive, functional moments | Expressive moments, large-format forms, contained spaces |
| Assistive text | Helper text visible below the field | Delivered via tooltip (no external helper slot) |

This axis repeats consistently across form, number-input, and search in the reference material; treat it as a system-wide axis, not a per-component invention.

### Search style

- Default: no visible label, magnifier icon as affordance — global or page-level search.
- Fluid: label inside the field — expressive contexts and fluid forms.

### File-uploader dimensions

| Dimension | Option | Use when |
|---|---|---|
| Action zone | Buttons | Any platform; mandatory on mobile |
| Action zone | Drag-and-drop + button | Web only; dropping accelerates the flow |
| File item type | Standard list item | Full file metadata needed |
| File item type | Compact list item | Reduced metadata, little space |
| File item type | Media item | Images/video only; preview matters, metadata does not (menus, covers, vehicle photos) |
| File item type | List item with artwork | Metadata (name, format, size, status) matters as much as the preview; supports labeled status and multiple actions |
| Uploaded-files layout | Single (repositioned action zone) | One file; minimize vertical space |
| Uploaded-files layout | Vertical list | Multiple files where metadata matters |
| Uploaded-files layout | Grid | Multiple media items (most common for media) |
| Uploaded-files layout | Horizontal carousel | Multiple media items with horizontal scroll; next item must peek ≥ 16px |
| Artwork aspect ratio | 1:1 (default) or 4:3 | 4:3 only when the visual content requires it |

### Pin-input masking

- Masked (dots): sensitive/private codes.
- Unmasked: non-sensitive scenarios where reading back the code matters.

### Required/optional marking style (form)

- Default: textual suffix such as "(required)" / "(optional)".
- Asterisk (*): only when labels are too long for the suffix; an explanatory legend is then mandatory.

### Field modifiers and enhancers

- Password modifier: masked characters + visibility toggle — passwords and secrets.
- Character/word counter: only when a limit exists and the user needs to see remaining allowance.
- Leading/trailing enhancers (icons, auxiliary actions): optional; reinforce field meaning or add actions (magnifier, visibility toggle).

---

## Placement and layout

- Standard field anatomy (default style): label above the field, helper text below; the error/warning message replaces the helper text below the field.
- Render validation messages immediately adjacent to the affected field — never grouped elsewhere (e.g., at the end of the form).
- Align inputs and their labels to grid columns; never extend inputs into the gutters — it misaligns labels with the surrounding typographic content.
- Form spacing: ~32px vertical separation between components in default style; 0 in fluid style.
- One file-uploader per screen as the norm. Exception: multiple uploaders are tolerable only if each has a clearly differentiated label.
- Left-align the upload button or drop zone with the uploaded-files list; multiple files stack vertically beneath it.
- Single-file uploads: reposition the action zone to minimize vertical footprint.
- Mobile grids: at most 2 text fields per row; at most 3 uploaded-file items per row.
- Horizontal carousel of uploaded media: the next item must peek at least 16px from the screen edge so users know more content exists.
- Number-input layout: decrement (−) control to the left of the value, increment (+) to the right, flanking the field.
- Search placement follows its data scope: global (site header), page level, or component level.
- Pin-input has intrinsic width (content-sized); if slots exceed the available width, each slot shrinks to fit.
- Text fields and uploaders work with any system grid and commonly sit in compact layouts on web.

---

## Content rules

- **Label:** always present and persistent; sentence case; short and concise; no trailing colon.
- **Placeholder:** a hint about the expected format or data type only. Never a label substitute, never the sole carrier of essential information — it disappears the moment the user types (strong convergent rule).
- **Helper text / hint:** pertinent and actionable; remains visible while the field has focus. For number-input, state min/max bounds when they exist. For file-uploader, state file limitations and requirements.
- **Required/optional marking:** mark only the minority category — "(optional)" in mostly-required forms; "(required)" in mostly-optional forms. If an asterisk is used, include an explicit legend explaining it.
- **Character limits:** never restrict address length (risks dropping important information); use generous limits on names (short caps can be culturally discriminatory); use high limits on message-composition fields.
- **File-uploader copy:** declare requirements up front and concretely (e.g., "PDF only, max 5MB") — never vague instructions like "upload your file". Single-file uploaders use singular language; multi-file uploaders state the maximum file count. Default microcopy pattern: a heading like "Upload files" and a button like "Add files" — always concise.
- **File name overflow:** long names truncate, never wrap or overflow. The reference systems diverge on position (middle truncation vs trailing ellipsis) — pick one convention per target DS and keep it (`needs_validation`, project decision).
- **Search placeholder:** short hint at what can be searched (e.g., "Search networks or devices").
- **Number-input:** always initialize with a default value (typically 0 or 1); never empty.
- **Fluid-style fields:** all assistive text moves to tooltips (no external helper slot exists).
- **Error messages:** explain what failed and how to fix it, with clear guidance — especially for upload failures.

---

## Behavior and interaction conventions

- **Shared state vocabulary:** enabled, active (typing), focus, error, warning, disabled, read-only. One reference system extends this with filled, success, incomplete/complete, and loading (up to 13 states); adopt the subset the target DS supports.
- **Two validation layers:** error/success validate the *content* of the value continuously while typing (e.g., phone format); incomplete/complete track only *whether* a field was filled, without judging content. Do not conflate them.
- **Disabled vs read-only semantics:** disabled is not focusable, is excluded from Tab order, and its value is not submitted; read-only is focusable, in Tab order, and its value is submitted. Choosing the wrong one breaks form semantics and screen-reader access.
- **Error state = triple indicator:** error border + error icon + text message, simultaneously. Never rely on color alone; never remove or restyle the system-provided validation styles (accessibility requirement).
- **Timely validation:** show the message next to the affected field and avoid showing multiple validation messages at once.
- **Pin-input is one logical string:** despite visual slots, error/success applies only when the whole entry is complete and always to the component as a whole — never to an individual slot. Unmasked placeholder fill algorithm: no explicit placeholder → default placeholder; custom placeholder longer than the slot count → show the first n characters; shorter → repeat in a loop until all slots are filled.
- **Masked entry:** characters hide as typed; the user can toggle visibility with a view icon.
- **Upload feedback:** continuous per-file progress (progress bar or status message) is mandatory. Each file transitions loading → success → uploaded; on failure, show an error state with resolution guidance.
- **Drop zone feedback:** visual change (solid border + background) while a file is dragged over; immediate error feedback when a dropped file violates requirements or exceeds the maximum count.
- **Search interactions:** the clear icon (X) appears only once the field has content. Keyboard: Enter submits the query; Esc clears the field; Space/Enter on the clear icon clears the content.
- **Number-input interactions:** click in the field to focus and type; click −/+ to step. Keyboard: Tab navigates to the component; Up/Down arrows adjust the value.
- **Text overflow:** truncate to one line or, sparingly, allow vertical overflow; if entries are routinely long-form, switch to textarea.
- **Textarea sizing:** user-resizable via handle; minimum height ~40px, no maximum.
- **AI presence:** if the target DS defines an AI visual treatment, it may apply broadly (whole form) or focally (only AI-generated/assisted fields); record which scope the product chooses.

---

## Anti-patterns

| Don't | Instead | Why |
|---|---|---|
| Put essential information in the placeholder | Keep the placeholder as a hint; move essential info to the persistent label or helper text | Placeholders vanish when typing starts — users lose the information |
| Show multiple validation messages at once across a form | Validate timely and show each message next to its field at the relevant moment | Reduces cognitive overload and confusion |
| Remove or restyle the provided validation state styles | Keep border + icon + message as shipped | Redundant indicators are an accessibility requirement |
| Show an error on an individual pin slot before the code is complete | Treat the PIN as one string; apply error/success to the whole component only when full | Partial-entry errors are false negatives and confuse users |
| Place several file-uploaders for one related upload | Use one uploader configured for multiple files, with the maximum declared | Multiple drop targets invite dropping files in the wrong place |
| Use vague upload copy ("Upload your file") | State accepted format, max size, and max count up front ("PDF only, max 5MB") | Prevents avoidable upload failures |
| Hang inputs into the grid gutters | Align inputs and labels to grid columns | Keeps labels aligned with surrounding typographic content |
| Apply restrictive character limits to addresses or names | No limit on addresses; generous limits on names; high limits on messages | Short caps drop information and can be culturally discriminatory |
| Put more than 2 text fields per row on mobile | 1–2 per row on mobile; 3-field rows are web-only | Overly narrow fields hinder reading and entry |
| Add search over a small/simple dataset visible in one view | Keep content directly navigable; reserve search for large/complex datasets | A search box over trivial data adds friction without benefit |
| Use +/− steppers for large value changes | Use a slider for wide ranges, or a text-input for continuous values | Repeated stepping demands too many clicks |
| Allow routine vertical overflow in a single-line field | Use a textarea for long-form entry; overflow only sparingly | Single-line fields truncate or break layout with long content |
| Mark every field as required (or every field as optional) | Mark only the minority category | Uniform marking is noise; minority marking is signal |

---

## Machine rules

Generalized to any DS: `selector.component` names the generic concept (map to the target DS's components). Per the evidence model, `error`-severity rules derived only from patterns must be downgraded to `warning` until confirmed against the target DS.

```yaml
- id: PAIR-INPUT-001
  type: pairing
  title: "Every input has a persistent label"
  selector:
    component: [text-input, textarea, number-input, pin-input, password-input, file-uploader, search]
  constraint: { op: requires, element: label, companion: persistent }
  exceptions:
    - "default-style search may use a magnifier icon affordance instead of a visible label, with an accessible name"
  rationale: "Placeholders disappear on typing; a placeholder is not a label (comprehension and a11y)."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [a11y, content]

- id: CONT-LABEL-001
  type: content
  title: "Label microcopy: sentence case, concise, no trailing colon"
  selector: { component: any-input, props: { slot: label } }
  constraint: { op: matches, case: sentence, forbids_suffix: ":" }
  rationale: "Consistent, scannable labels."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [microcopy]

- id: CONT-PLACEHOLDER-001
  type: content
  title: "No essential information lives only in the placeholder"
  selector: { component: [text-input, textarea, search], props: { slot: placeholder } }
  constraint: { op: forbids, usage: "sole carrier of required information" }
  alternatives: [label, helper-text]
  rationale: "Placeholder text disappears when the user types."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [content, a11y]

- id: A11Y-VALIDATION-001
  type: accessibility
  title: "Error state shows border + icon + message simultaneously"
  selector: { component: any-input, context: { state: error } }
  constraint: { op: requires, element: [error-border, error-icon, error-message] }
  rationale: "Color alone fails low-vision and color-blind users."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [a11y, validation]

- id: A11Y-VALIDATION-002
  type: accessibility
  title: "Provided validation styles are immutable"
  selector: { component: any-input }
  constraint: { op: forbids, usage: "removing or redefining system validation styles" }
  rationale: "Validation styling is an accessibility-bearing contract."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [a11y]

- id: PLACE-VALIDATION-001
  type: placement
  title: "Validation message renders adjacent to its field"
  selector: { component: any-input, props: { slot: validation-message } }
  constraint: { op: position, region: below-field, replaces: helper-text }
  rationale: "Spatial proximity links the error to its cause."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [validation, layout]

- id: BEH-FORM-001
  type: state-behavior
  title: "Avoid multiple simultaneous validation messages"
  selector: { component: form }
  constraint: { op: max_count, value: 1, of: visible-validation-messages, at: a-time }
  rationale: "Reduces cognitive overload."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [validation]

- id: BEH-HELPER-001
  type: state-behavior
  title: "Helper text stays visible on focus"
  selector: { component: [text-input, textarea, number-input], context: { state: focus } }
  constraint: { op: requires, element: helper-text, when: present }
  rationale: "Guidance must be available exactly while the user types."
  severity: info
  evidence: recommended
  source_label: "reference system B"
  tags: [content]

- id: CARD-PIN-001
  type: cardinality
  title: "Pin-input slot count between 4 and 8"
  selector: { component: pin-input }
  constraint: { op: within, min: 4, max: 8, unit: slots }
  rationale: "Supported range; outside it, use another entry pattern."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [cardinality]

- id: BEH-PIN-001
  type: state-behavior
  title: "Pin validation applies to the whole component only when complete"
  selector: { component: pin-input }
  constraint: { op: forbids, usage: "error/success on an individual slot or before all slots are filled" }
  rationale: "The PIN is one logical string."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [validation, state]

- id: CONT-PIN-001
  type: content
  title: "Unmasked pin placeholder fill algorithm"
  selector: { component: pin-input, props: { masking: unmasked, slot: placeholder } }
  constraint: { op: expr, value: "none -> default; len>=slots -> first n chars; len<slots -> loop-repeat to fill" }
  rationale: "Deterministic, documented fill behavior."
  severity: info
  evidence: recommended
  source_label: "reference system A"
  tags: [content]

- id: BEH-PIN-002
  type: state-behavior
  title: "Sensitive codes use the masked variant"
  selector: { component: pin-input, context: { data: sensitive } }
  constraint: { op: equals, prop: masking, value: masked }
  rationale: "Protects private data (banking, card PIN) from shoulder surfing."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [security]

- id: COMP-PIN-001
  type: composition
  title: "Pin-input is content-width; slots shrink to fit"
  selector: { component: pin-input }
  constraint: { op: expr, value: "width = intrinsic; if slots overflow container, shrink each slot" }
  rationale: "Documented responsive behavior."
  severity: info
  evidence: recommended
  source_label: "reference system A"
  tags: [layout]

- id: PAIR-PASSWORD-001
  type: pairing
  title: "Masked entry pairs with a visibility toggle"
  selector: { component: password-input }
  constraint: { op: requires, element: visibility-toggle }
  rationale: "Lets users verify input without sacrificing privacy by default."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [interaction]

- id: CARD-UPLOAD-001
  type: cardinality
  title: "One file-uploader per screen"
  selector: { component: file-uploader, context: { scope: screen } }
  constraint: { op: max_count, value: 1 }
  exceptions:
    - "multiple uploaders allowed only if each carries a clearly differentiated label"
  rationale: "Multiple drop targets invite dropping files in the wrong place."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [cardinality]

- id: PAIR-UPLOAD-001
  type: pairing
  title: "Multiple uploaders require distinct labels"
  selector: { component: file-uploader, context: { count_on_screen: ">1" } }
  constraint: { op: requires, element: label, companion: unique-per-instance }
  rationale: "Prevents confusion about which file goes where."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [content]

- id: CONT-UPLOAD-001
  type: content
  title: "Uploader declares requirements up front"
  selector: { component: file-uploader }
  constraint: { op: requires, element: requirements-text, covering: [accepted-formats, max-file-size] }
  rationale: "Prevents avoidable upload failures."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [content]

- id: CONT-UPLOAD-002
  type: content
  title: "Multi-file uploader states the maximum count"
  selector: { component: file-uploader, props: { multiple: true } }
  constraint: { op: requires, element: max-count-text }
  rationale: "Users must know the limit before starting."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [content]

- id: CONT-UPLOAD-003
  type: content
  title: "Single-file uploader uses singular language"
  selector: { component: file-uploader, props: { multiple: false } }
  constraint: { op: matches, formula: "singular noun phrasing" }
  rationale: "Copy must match the actual limit."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [microcopy]

- id: BEH-UPLOAD-001
  type: state-behavior
  title: "Per-file progress feedback during upload"
  selector: { component: file-uploader, context: { event: uploading } }
  constraint: { op: requires, element: [progress-indicator-or-status-message], per: file }
  rationale: "Users need visibility into each file's progress and state."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [state, feedback]

- id: BEH-UPLOAD-002
  type: state-behavior
  title: "File state sequence loading → success → uploaded; error on failure"
  selector: { component: file-list-item }
  constraint: { op: cycle, states: [loading, success, uploaded], on_failure: error-with-resolution-message }
  rationale: "Documented loading sequence with guided recovery."
  severity: info
  evidence: recommended
  source_label: "reference system B"
  tags: [state]

- id: BEH-DROPZONE-001
  type: state-behavior
  title: "Drop zone errors on invalid or excess files"
  selector: { component: drag-and-drop-zone }
  constraint: { op: requires, element: error-feedback, when: "file violates requirements or exceeds max count" }
  rationale: "Validate at the point of interaction."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [validation]

- id: PLAT-DROPZONE-001
  type: platform-context
  title: "Drag-and-drop is web only"
  selector: { component: drag-and-drop-zone, context: { platform: [mobile] } }
  constraint: { op: forbids, usage: "drag-and-drop action zone on mobile" }
  alternatives: [file-uploader-with-buttons]
  rationale: "The OS file-drag gesture does not exist on mobile."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [platform]

- id: COMP-DROPZONE-001
  type: composition
  title: "Every drop zone offers a click/button path"
  selector: { component: drag-and-drop-zone }
  constraint: { op: requires, element: click-or-button-alternative }
  rationale: "Keyboard and assistive-tech users cannot drag files."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [a11y]

- id: PLACE-UPLOAD-001
  type: placement
  title: "Uploaded files left-align with the action zone and stack vertically"
  selector: { component: file-uploader, props: { slot: uploaded-files } }
  constraint: { op: align, value: left, stacking: vertical }
  rationale: "Keeps the upload flow scannable as one column."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [layout]

- id: CONT-FILENAME-001
  type: content
  title: "Overflowing file names truncate, never overflow"
  selector: { component: file-list-item, props: { slot: file-name } }
  constraint: { op: max_lines, value: 1, overflow: truncate }
  exceptions:
    - "truncation position (middle vs trailing ellipsis) is a project decision; the references diverge"
  rationale: "Preserves layout integrity."
  severity: info
  evidence: needs_validation
  source_label: "reference systems A+B (divergent)"
  tags: [content, truncation]

- id: DIM-INPUT-001
  type: dimension
  title: "Control heights follow the sm/md/lg scale"
  selector: { component: [text-input, number-input, search, file-uploader-button] }
  constraint: { op: one_of, prop: height, value: [32, 40, 48], unit: px, default: 40 }
  rationale: "Unified three-step size scale; map values to the target DS tokens."
  severity: error
  evidence: recommended
  source_label: "reference system B"
  tags: [size]

- id: DIM-TEXTAREA-001
  type: dimension
  title: "Textarea minimum height 40px, resizable, no maximum"
  selector: { component: textarea }
  constraint: { op: within, min: 40, max: none, unit: px, via: resize-handle }
  rationale: "Documented multiline sizing behavior."
  severity: info
  evidence: recommended
  source_label: "reference system B"
  tags: [size]

- id: PLACE-FORM-001
  type: placement
  title: "Form vertical spacing by style"
  selector: { component: form }
  constraint: { op: pairs, map: { default-style: "32px between components", fluid-style: "0px between components" } }
  rationale: "Spacing is part of the style axis contract."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [layout, style-axis]

- id: PLACE-FORM-002
  type: placement
  title: "Inputs and labels align to grid columns, never into gutters"
  selector: { component: form }
  constraint: { op: forbids, usage: "extending inputs into grid gutters" }
  rationale: "Keeps labels aligned with surrounding typographic content."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [layout, grid]

- id: CONT-FORM-001
  type: content
  title: "Mark only the minority field category"
  selector: { component: form }
  constraint: { op: pairs, map: { mostly-required: "mark optional fields '(optional)'", mostly-optional: "mark required fields '(required)'" } }
  rationale: "Minority marking is signal; uniform marking is noise."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (reconciled)"
  tags: [microcopy]

- id: PAIR-FORM-001
  type: pairing
  title: "Asterisk marking requires a legend"
  selector: { component: form, props: { required_marker: asterisk } }
  constraint: { op: requires, element: asterisk-legend }
  rationale: "The asterisk alone is not self-explanatory."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [content, a11y]

- id: BEH-NUMBER-001
  type: state-behavior
  title: "Number-input always initializes with a default value"
  selector: { component: number-input }
  constraint: { op: requires, prop: default-value, hint: "typically 0 or 1; never empty" }
  rationale: "Relative stepping needs a starting point."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [state]

- id: A11Y-NUMBER-001
  type: accessibility
  title: "Number-input keyboard contract"
  selector: { component: number-input }
  constraint: { op: requires, keyboard: { tab: focus-component, arrow-up: increment, arrow-down: decrement } }
  rationale: "Keyboard parity with pointer stepping."
  severity: error
  evidence: recommended
  source_label: "reference system B"
  tags: [a11y, keyboard]

- id: CONT-NUMBER-001
  type: content
  title: "Helper text declares numeric bounds when they exist"
  selector: { component: number-input, context: { has_bounds: true } }
  constraint: { op: requires, element: helper-text, covering: [min, max] }
  rationale: "Users should know the valid range before failing."
  severity: info
  evidence: recommended
  source_label: "reference system B"
  tags: [content]

- id: BEH-SEARCH-001
  type: state-behavior
  title: "Clear icon visible only when the field has content"
  selector: { component: search, props: { slot: clear-icon } }
  constraint: { op: requires, visibility: "only when value is non-empty" }
  rationale: "Conditional affordance avoids dead controls."
  severity: error
  evidence: recommended
  source_label: "reference system B"
  tags: [state]

- id: A11Y-SEARCH-001
  type: accessibility
  title: "Search keyboard contract"
  selector: { component: search }
  constraint: { op: requires, keyboard: { enter: submit-query, escape: clear-field, space-or-enter-on-clear-icon: clear-content } }
  rationale: "Standard keyboard contract for search fields."
  severity: error
  evidence: recommended
  source_label: "reference system B"
  tags: [a11y, keyboard]

- id: BEH-STATE-001
  type: state-behavior
  title: "Disabled vs read-only semantics"
  selector: { component: any-input }
  constraint: { op: pairs, map: { disabled: "not focusable; out of tab order; value not submitted", read-only: "focusable; in tab order; value submitted" } }
  rationale: "Choosing the wrong state breaks form semantics and screen-reader access."
  severity: error
  evidence: recommended
  source_label: "reference system A"
  tags: [state, a11y]

- id: PLACE-MOBILE-001
  type: placement
  title: "Max 2 text fields per row on mobile"
  selector: { component: text-input, context: { platform: [mobile] } }
  constraint: { op: max_count, value: 2, per: row }
  rationale: "Narrow fields hinder reading and entry."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [layout, responsive]

- id: PLACE-MOBILE-002
  type: placement
  title: "Max 3 uploaded-file items per row on mobile"
  selector: { component: [file-list-item, media-item], context: { platform: [mobile] } }
  constraint: { op: max_count, value: 3, per: row }
  rationale: "Density limit for mobile grids."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [layout, responsive]

- id: THR-CAROUSEL-001
  type: threshold
  title: "Carousel peek of at least 16px"
  selector: { component: media-item, context: { layout: horizontal-carousel } }
  constraint: { op: within, min: 16, unit: px, of: next-item-peek }
  rationale: "The peek signals that more scrollable content exists."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [layout]

- id: CONT-LIMITS-001
  type: content
  title: "No restrictive max length on identity fields"
  selector: { component: text-input, context: { semantic: [address, name, message] } }
  constraint: { op: pairs, map: { address: "no maxlength", name: "generous maxlength", message: "high maxlength" } }
  rationale: "Short caps drop information or discriminate culturally."
  severity: warning
  evidence: recommended
  source_label: "reference system A"
  tags: [content, inclusion]

- id: COMP-FLUID-001
  type: composition
  title: "Fluid-style assistive text goes through tooltips"
  selector: { component: any-input, props: { style: fluid } }
  constraint: { op: requires, element: tooltip, replacing: helper-text }
  rationale: "The fluid layout reserves no space below the field."
  severity: info
  evidence: recommended
  source_label: "reference system B"
  tags: [style-axis]

- id: DIM-MEDIA-001
  type: dimension
  title: "Media artwork aspect ratio 1:1 default, 4:3 optional"
  selector: { component: media-item, props: { slot: artwork } }
  constraint: { op: one_of, prop: aspect-ratio, value: ["1:1", "4:3"], default: "1:1" }
  rationale: "Only documented customization values."
  severity: info
  evidence: recommended
  source_label: "reference system A"
  tags: [size]

- id: SUBST-INPUT-001
  type: substitution
  title: "Predefined values use selection controls, not free text"
  selector: { component: text-input, context: { values: enumerable } }
  constraint: { op: forbids, usage: "free text entry for a finite predefined list" }
  alternatives: [select, dropdown, radio-group]
  rationale: "Selection prevents typos and normalizes data."
  severity: error
  evidence: recommended
  source_label: "reference system B"
  tags: [decision]

- id: SUBST-INPUT-002
  type: substitution
  title: "Long-form entry switches to textarea"
  selector: { component: text-input, context: { expected_length: long-form } }
  constraint: { op: switch_to, component: textarea, when: { entry: "spans multiple lines" } }
  rationale: "Single-line fields truncate or overflow long content."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [decision]

- id: SUBST-NUMBER-001
  type: substitution
  title: "Large value changes switch to slider or text entry"
  selector: { component: number-input }
  constraint: { op: switch_to, component: slider, when: { change_magnitude: large-range } }
  alternatives: [slider, text-input]
  rationale: "Stepping across wide ranges demands too many clicks; continuous values are faster typed."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [decision]

- id: SUBST-SEARCH-001
  type: substitution
  title: "No search over trivially small datasets"
  selector: { component: search, context: { dataset: "small or single-view" } }
  constraint: { op: forbids, usage: "search over data findable in one view" }
  alternatives: [navigation, visible-content]
  rationale: "Adds friction without benefit."
  severity: warning
  evidence: recommended
  source_label: "reference system B"
  tags: [decision]
```

---

## Designer validation points

These are product-intent or divergence decisions. Never auto-resolve them; always route to the design owner (`needs_validation`).

1. **Productive vs expressive (default vs fluid style):** which moments of the product are "expressive" is pure product intent; the style axis must be assigned per surface by the design owner.
2. **Required vs optional field mix per form:** the minority-marking rule depends on knowing which fields are truly required — a product decision, not a pattern.
3. **Data sensitivity classification:** whether a given code/value counts as sensitive (forcing masked pin/password treatment) is a product/security decision.
4. **File requirements:** accepted formats, max file size, and max file count are product constraints that must be supplied before the uploader copy can be written.
5. **File-name truncation convention:** the reference systems diverge (middle truncation vs trailing ellipsis); pick and record one convention per target DS.
6. **Search scope:** whether search is global, page-level, or component-level — and whether it also filters — depends on the product's information architecture.
7. **Field semantics for limits:** identifying which fields are addresses, names, or messages (to apply the no-restrictive-limit rules) requires content-model knowledge.
8. **Number-input default value and bounds:** the starting value (0 vs 1 vs domain-specific) and min/max are domain decisions.
9. **AI-presence scope:** broad (whole form) vs focal (AI-assisted fields only) treatment is a product stance.
10. **Platform scope:** confirming which platforms the product ships on determines whether drag-and-drop variants are even permissible.
11. **Size-token mapping:** the 32/40/48 scale is a reference pattern; the target DS's actual size tokens must be confirmed before serialized `dimension` rules run at `error` severity.
12. **Runtime/a11y behaviors** (focus retention of helper text, keyboard contracts, screen-reader announcement of validation): require runtime and assistive-technology validation before being treated as observed facts.
