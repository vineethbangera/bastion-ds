# Component log: Field

Session: interview mode (~60 min), design-first route. Started 2026-11-30 on branch `rehearsal-1`.

## Decisions

- **Step 0 (lead):** Field is presentational. It takes `error` as a prop and owns no validation or form state, so it works with both react-hook-form and plain React state.

- **Step 1 (lead):** assumptions confirmed. Route: design first. Figma: https://www.figma.com/design/Sl2vd4yh378lPS6Wul4JPc/Bastion-Library?node-id=12733-1492
- **Step 1 (lead):** Field composes, like Radix `asChild`. It passes `id`, `aria-describedby` and `aria-invalid` into its one child. Trade-off: every control must accept and forward those props. Bastion `Input` already does.
- **Step 1 (lead):** `required` prop. It shows a visible marker next to the label, adds screen-reader text "required", and passes the native `required` attribute to the control.
- **Step 1 (lead):** focus on submit belongs to the form. Field does not announce errors (no live region).
- **Step 1 (lead):** no layout variants (horizontal label etc.) for now.

- **Step 2 (lead):** spec approved as is. The API is `label`, `description`, `error`, `required`, `disabled`, one child control and `className` on the wrapper. Field merges the child's `id` and `aria-describedby` instead of using Radix `Slot`. Tokens: `text-foreground`, `text-muted-foreground`, `text-destructive-text`, `gap-1.5`; the required marker uses `text-destructive-text`.

- **Step 3 (lead):** plan approved. 4 slices, each with code and Figma. The Figma set is new, and the draft stays untouched. Figma variant axes are `error` and `disabled`, with no error+disabled combination. LongContent and the plain-state submit form are cut and logged as follow-ups.

## Build log
- **Slice 1 (candidate):**
  - Code: `src/components/field.tsx` (label via Radix Label, `useId`, keeps the child's own `id`), export in `src/index.ts`, and stories `Default` and `KeepsControlId` with play tests. lint ✓, typecheck ✓, test ✓ (114/114; Field 4/4 across Light and Dark).
  - Figma: new component set `Field` (12736:815) on "↳ Field 2", with variant `error=false, disabled=false`. The label uses text style `sm/leading-normal/medium`, a fill bound to `foreground`, and gap `spacing/1,5`. The control is an Input instance with an `INSTANCE_SWAP` property `control` (preferred: Input, Textarea) and exposed nested properties.
  - Deviation: the export moved forward from slice 4 so stories can import from `src`.
- **Slice 2 (candidate):**
  - Code: `description` and `error` props. `aria-describedby` merges the description id, the error id and the control's own value, in that order. `aria-invalid` is set only with an error. The error is a lucide `CircleAlert` (`aria-hidden`) plus text in `text-destructive-text`; the description uses `text-muted-foreground`. Stories: `WithDescription`, `WithError`, `ErrorWithDescription` and `MergesOwnDescribedBy`, each with play tests on the accessible description. lint ✓, typecheck ✓, test ✓ (122/122; Field 12/12 across Light and Dark).
  - Figma: `description` (boolean, default off) and `descriptionText` (text), bound to `muted-foreground` with text style `sm/leading-normal/normal`. The `error` row is Lucide `circle-alert` plus `errorText`, bound to `destructive-text`. New variant `error=true, disabled=false` (12737:543) uses Input `error=true`. Review frame "Field review" (12737:554).
  - Fixed during the slice: cloning the variant dropped its text and boolean property links, so the label showed "Label". Rebound and rechecked.
  - Story renamed `Error` → `WithError` so it doesn't shadow the global `Error`.
  - **Checkpoint 4, slice 2 (lead): option (a).** The `control` swap drives the default variant. In the error and disabled variants, designers swap the nested Input directly. This is noted in the component description.
  - Was an open decision: in the `error=true` variant, switching the Input to its error state removed the `control` instance-swap link. The swap property drives the control only in the default variant. Options: (a) accept it; designers can still swap the nested instance by hand, since it's exposed, (b) drop the `control` swap property everywhere and rely on native nested swap, or (c) bind the error variant back to `control` and lose the red border.

- **Slice 3 (candidate):**
  - Code: `required` adds an `aria-hidden` "*" in `text-destructive-text`, visually hidden text "required" and native `required` on the control. `disabled` passes `disabled` to the control, sets `data-disabled` on the root and gives the label `opacity-50`. Both also respect a value already set on the child. Stories: `Required` and `Disabled`. lint ✓, typecheck ✓, test ✓ (126/126; Field 16/16 across Light and Dark).
  - Figma: `required` boolean shows a "*" marker bound to `destructive-text` in both variants. New variant `error=false, disabled=true` (12738:249) uses Input `state=disabled`, with the label row at 50% opacity. Property links were rebound after cloning. The component description notes the screen-reader text and the swap rule. Review frame updated.
  - **Checkpoint 4, slice 3 (lead): drop the hidden "required" text.** It was announced twice, once from the label and once from native `required`. Now the "*" is `aria-hidden` and visual only, and native `required` does the announcing. This changes the Step 1 decision ("screen-reader text saying 'required'"). The `Required` story now checks for the label name "Target range" plus `toBeRequired`.
  - The label became `flex gap-1` so the marker sits next to it.
- **Slice 4 (candidate):**
  - Usage page `stories/components/field.mdx`: purpose, help text and errors (with a react-hook-form snippet), required (with a `noValidate` note), and the control-forwarding rule. Four Do/Don't pairs: placeholder as label, replacing help text with a vague error, a typed "*", and a hand-built label plus red paragraph.
  - Code Connect `figma/field.figma.ts` (node 12736:815). It maps label, description/descriptionText, error/errorText, required and disabled, and reads the control from the nested "control" layer so it works in every variant.
  - Changeset `.changeset/field-component.md`: `@vineethbangera/ui` minor.
  - Storybook sidebar order: Field added after Input.
  - lint ✓, typecheck ✓ (including the figma tsconfig), test ✓ (126/126), `figma:parse` ✓.
  - Not verified: Input has no Code Connect file yet. If `executeTemplate()` on a nested Input without a template throws rather than returning nothing, the Field snippet fails in Dev Mode. This can only be checked once Code Connect is published (Org plan). Follow-up: add `input.figma.ts`. A label with mixed inline content would lay out as flex items.

- **Checkpoint 4, slice 4 (lead):** kept.

## Step 5: self-review (candidates, awaiting the lead)
1. Figma: the error icon instance has an unbound white fill in all 3 variants (the same pattern as the draft). Fix: remove the fill.
2. Code: `data-disabled` on the root isn't in the spec and nothing uses it. Remove it, or keep it as a styling hook.
3. Code: a control that doesn't forward the props fails silently (no label link, no describedby). Options: a dev-only `console.warn`, or rely on docs and the rule.
4. Code: `error=""` counts as no error. That's intentional, but not documented in the prop comment.
5. Figma: the "Field review" frame sits on the library page. Keep it as a showcase, or move it.
6. Spec deviations, all lead-approved: no hidden "required" text; the export landed in slice 1.
- **Checkpoint 5 (lead):** fix 1, 2 and 4 now; log 3 and 5 as follow-ups. Done: the icon fill is removed in all 3 variants (12737:535, 12737:549, 12738:256), `data-disabled` is removed, and the `error` comment now documents the empty values.

7. Risks: `cloneElement` is a legacy React API (low risk, but noted). The bundle adds `@radix-ui/react-label` and one lucide icon, both tree-shaken. The props become public API at 0.4.0 (minor).

## Step 6: handoff (draft, awaiting the lead's wording)

**Figma mapping** (every Figma property matches a code prop)

| Figma property | Code prop | Allowed values |
|---|---|---|
| `label` (text) | `label` | any text, required |
| `description` (boolean) + `descriptionText` (text) | `description` | omitted when off; otherwise text |
| `error` (variant) + `errorText` (text) | `error` | `false` → omitted; `true` → text |
| `required` (boolean) | `required` | true / false |
| `disabled` (variant) | `disabled` | true / false |
| `control` (instance swap) + nested "control" layer | `children` | Input, Textarea (preferred) |

**Designers:** use Field for any single text control. Don't use it for groups of checkboxes or radios. Do: keep help text visible with an error. Don't: put "*" in the label text.

**AI:** only `label`, `description`, `error`, `required`, `disabled` around a Bastion `Input`. Always a Field, never a hand-made `<label>`. Never style the error text. Errors say what's wrong and how to fix it.

**Left out:** layout variants, tooltips, separate parts, fieldset/groups, live-region announcements, localised strings (none needed since the hidden "required" text was dropped), and a typed AI schema (cut for time).

- **Checkpoint 6 (lead):** handoff approved as drafted.

## Step 7: close (draft talking points, awaiting the lead's wording)
1. Decisions: Field is presentational and composes one control. Cost: controls must forward five props. Required is a visual "*" plus native `required`, announced once. Figma holds a real Input, so height, focus and the error border have one source.
2. Left out: layouts, tooltips, separate parts, groups, live announcements and an AI schema. Cheap to add later, expensive to take back.
3. Next: `input.figma.ts` (unblocks verifying Code Connect), the Input page fixes, a fieldset component, the cut stories, and the optional-vs-required marking decision.

## Rules for future controls
- Every Bastion form control must accept and forward `id`, `aria-describedby`, `aria-invalid`, `required` and `disabled` to its focusable element, so it works inside Field.

## Open questions
- Dense admin forms where most fields are required: mark optional fields instead? Later decision.

## Follow-ups
- Stories cut for time: LongContent, and a plain-state form that shows errors on submit.
- Add `figma/input.figma.ts` so Field's Code Connect snippet can show the real Input props, and so `executeTemplate()` is safe.
- (Self-review 3) Consider a dev-only `console.warn` when the control inside Field doesn't forward `id` or `aria-describedby`. Today a non-forwarding custom control fails silently.
- (Self-review 5) Decide whether the "Field review" frame (12737:554) stays on the library page as a showcase or moves.
- Input Usage page still says "Bastion doesn't have a Field component yet". Update it to point at Field.
- Figma: the old draft `Field` (12733:1492) and the new set share the name "Field". Delete or rename the draft once the new set is approved (lead's call).
- Input Usage page (`stories/components/input.mdx`): swap the inline `style={{ color: "var(--destructive)" }}` on the error example for `text-destructive-text`. It may fail contrast.

## Left out (and why)
- Validation and form state: they belong to the app or its form library (Step 0).
- Groups of controls (radio, checkbox sets): they need a `fieldset`/`legend` component. Follow-up.
- Separate `FieldLabel`, `FieldDescription` and `FieldError` parts: not until a real case needs them.
- Localising the screen-reader text "required": it's hard-coded English for now. Follow-up.

## Step 2b: Figma check (node 12733:1492, page "↳ Field 2")
- One `COMPONENT` (not a set). Only property: `Label` (text). Its children are `.field_label` and `.field_value_box` (a custom-drawn input with leading/trailing icon booleans and swaps, plus a `Value` text).
- Missing compared with the spec: description, error, required and disabled, plus a focus state. The control is fixed, not an instance swap.
- Tokens: the label text is hard-coded `#000000`, and the label and icon wrappers have hard-coded white fills. The value box fill is bound to `component/kbd/background` and the placeholder text to `component/badge/variant-secondary/text`, both the wrong roles. The placeholder uses the SF Pro 17 iOS style. The label is 12px (the spec says `text-sm`), the gap is 4 (the spec says 6), the box is 40 tall (Input is 32), and the border width is 1.33.
- Not in the spec: a trailing "?" icon (a help tooltip?) and a leading icon. Decision pending at 2b.
- **Checkpoint 2b (lead):** fix Figma as we build. Each code slice gets a matching Figma change.
- Already in the file for reuse: the ` ↳  Input` and ` ↳  Textarea` pages, and Theme variables `foreground`, `muted-foreground`, `destructive-text`, `input`, `ring`, plus `spacing/1,5` and `text/sm/*`. No new variables are needed.

## Notes from Step 0
- No Field or Label component exists. Input's Usage page labels inputs by hand.
- `input.mdx` styles its error text with an inline `var(--destructive)`, not `text-destructive-text`. Check its contrast; a Field could replace that example.
- Available to reuse: `Input` (already styles `aria-invalid`), `cn`, Radix `Label` (from `radix-ui`), lucide icons, and tokens `text-muted-foreground` and `text-destructive-text`.
