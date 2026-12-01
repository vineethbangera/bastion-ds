// url=https://www.figma.com/design/Sl2vd4yh378lPS6Wul4JPc/Bastion-Library?node-id=12736-815
// source=packages/ui/src/components/field.tsx
// component=Field
//
// Figma property → Bastion prop
//   label                         → label
//   description + descriptionText → description; omitted when description is off
//   error=true + errorText        → error; omitted when error=false
//   required                      → required
//   disabled=true                 → disabled
//   control (nested "control")    → children; the nested instance's own Code Connect
//                                   snippet if it has one, otherwise <Input />
// The control is read from the nested layer, not the `control` swap property,
// because the error and disabled variants aren't linked to that property.
import figma from "figma"

const instance = figma.selectedInstance

// Quote a string as a JSX attribute value, falling back to {"..."} if it holds a quote.
function attr(name: string, value: string) {
  return value.includes('"') ? ` ${name}={${JSON.stringify(value)}}` : ` ${name}="${value}"`
}

const label = instance.getString("label")
const description = instance.getBoolean("description") ? instance.getString("descriptionText") : undefined
const hasError = instance.getEnum("error", { true: true, false: false })
const error = hasError ? instance.getString("errorText") : undefined
const required = instance.getBoolean("required")
const disabled = instance.getEnum("disabled", { true: true, false: false })

let control
const controlLayer = instance.findLayers((layer) => layer.name === "control")[0]
if (controlLayer && controlLayer.type === "INSTANCE") {
  control = controlLayer.executeTemplate().example
}

export default {
  example: figma.code`<Field${attr("label", label)}${description ? attr("description", description) : ""}${error ? attr("error", error) : ""}${required ? " required" : ""}${disabled ? " disabled" : ""}>
  ${control ? figma.code`${control}` : "<Input />"}
</Field>`,
  imports: ['import { Field, Input } from "@vineethbangera/ui"'],
  id: "bastion-field",
  metadata: { nestable: false },
}
