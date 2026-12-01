import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent } from "storybook/test"

import { Field, Input } from "../../src"

const meta = {
  title: "Components/Field",
  component: Field,
  args: {
    label: "Target range",
    children: <Input placeholder="10.0.0.0/16" />,
  },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    // Clicking the label focuses the control: the label and control are linked.
    await userEvent.click(canvas.getByText("Target range"))
    await expect(canvas.getByRole("textbox", { name: "Target range" })).toHaveFocus()
  },
}

export const KeepsControlId: Story = {
  args: { children: <Input id="scan-target" placeholder="10.0.0.0/16" /> },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toHaveAttribute("id", "scan-target")
  },
}

export const WithDescription: Story = {
  args: { description: "CIDR notation, for example 10.0.4.0/24." },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toHaveAccessibleDescription("CIDR notation, for example 10.0.4.0/24.")
    await expect(input).not.toHaveAttribute("aria-invalid")
  },
}

export const WithError: Story = {
  args: {
    error: "The prefix must be 32 or less.",
    children: <Input defaultValue="10.0.4.0/33" />,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toHaveAttribute("aria-invalid", "true")
    await expect(input).toHaveAccessibleDescription("The prefix must be 32 or less.")
  },
}

export const ErrorWithDescription: Story = {
  args: {
    description: "CIDR notation, for example 10.0.4.0/24.",
    error: "The prefix must be 32 or less.",
    children: <Input defaultValue="10.0.4.0/33" />,
  },
  play: async ({ canvas }) => {
    // Both stay visible, and screen readers hear them in visual order.
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toHaveAccessibleDescription(
      "CIDR notation, for example 10.0.4.0/24. The prefix must be 32 or less."
    )
  },
}

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    // The "*" is visual only. Screen readers announce "required" once, from the native attribute.
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toBeRequired()
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true")
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    description: "Locked while a scan is running.",
    children: <Input defaultValue="10.0.4.0/24" />,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toBeDisabled()
  },
}

export const MergesOwnDescribedBy: Story = {
  args: {
    description: "CIDR notation, for example 10.0.4.0/24.",
    children: <Input aria-describedby="scope-note" placeholder="10.0.0.0/16" />,
  },
  render: (args) => (
    <div className="flex flex-col gap-3">
      <p id="scope-note" className="text-sm text-muted-foreground">
        Scans run against production.
      </p>
      <Field {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    // Field adds its ids and keeps the control's own aria-describedby.
    const input = canvas.getByRole("textbox", { name: "Target range" })
    await expect(input).toHaveAccessibleDescription(
      "CIDR notation, for example 10.0.4.0/24. Scans run against production."
    )
  },
}
