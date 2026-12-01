import * as React from "react"
import { CircleAlert } from "lucide-react"
import { Label as LabelPrimitive } from "radix-ui"

import { cn } from "../lib/utils"

/** Props Field passes into its control. Any control inside Field must forward these. */
type FieldControlProps = {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  required?: boolean
  disabled?: boolean
}

type FieldProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Visible label. Always required: Field has no hidden-label mode. */
  label: React.ReactNode
  /** Help text under the control, such as the expected format. Stays visible when there's an error. */
  description?: React.ReactNode
  /**
   * Error message. Setting it marks the control `aria-invalid`. Field never validates; the form decides when to pass it.
   * `undefined`, `null`, `false` and `""` all mean "no error", so `errors.x?.message` can be passed straight in.
   */
  error?: React.ReactNode
  /** Shows a marker on the label and sets the native `required` attribute on the control. */
  required?: boolean
  /** Disables the control and dims the label. */
  disabled?: boolean
  /** Exactly one control, such as `<Input />`. */
  children: React.ReactElement<FieldControlProps>
}

function hasContent(node: React.ReactNode) {
  return node !== undefined && node !== null && node !== false && node !== ""
}

function Field({
  label,
  description,
  error,
  required = false,
  disabled = false,
  children,
  className,
  ...props
}: FieldProps) {
  const generatedId = React.useId()
  const control = React.Children.only(children)
  // Keep the control's own id if it has one, so the label never points at the wrong element.
  const controlId = control.props.id ?? `${generatedId}-control`
  const descriptionId = hasContent(description) ? `${generatedId}-description` : undefined
  const errorId = hasContent(error) ? `${generatedId}-error` : undefined

  // Merge, don't replace: keep any aria-describedby the control already has.
  const describedBy =
    [descriptionId, errorId, control.props["aria-describedby"]]
      .filter(Boolean)
      .join(" ") || undefined

  return (
    <div
      data-slot="field"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    >
      <LabelPrimitive.Root
        data-slot="field-label"
        htmlFor={controlId}
        className={cn(
          "flex gap-1 text-sm font-medium text-foreground",
          disabled && "opacity-50"
        )}
      >
        {label}
        {/* Visual only: the native required attribute on the control is what screen readers announce. */}
        {required && (
          <span aria-hidden="true" className="text-destructive-text">
            *
          </span>
        )}
      </LabelPrimitive.Root>
      {React.cloneElement(control, {
        id: controlId,
        "aria-describedby": describedBy,
        "aria-invalid": errorId ? true : control.props["aria-invalid"],
        required: required || control.props.required,
        disabled: disabled || control.props.disabled,
      })}
      {descriptionId && (
        <p
          id={descriptionId}
          data-slot="field-description"
          className="text-sm text-muted-foreground"
        >
          {description}
        </p>
      )}
      {errorId && (
        <p
          id={errorId}
          data-slot="field-error"
          className="flex items-start gap-1.5 text-sm text-destructive-text"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

export { Field, type FieldProps }
