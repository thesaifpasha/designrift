import { PickerPanel } from "@/components/color-picker-panel"
import { ColorPicker } from "@/components/reui/color-picker"

/** The picker of the editor. In a file of its own, to load when it is opened. */
export function ClosingPicker({
  color,
  onChange,
}: {
  color: string
  onChange: (color: string) => void
}) {
  return (
    <ColorPicker
      aria-label="Your color"
      value={color}
      onValueChange={(next) => next && onChange(next)}
    >
      <PickerPanel />
    </ColorPicker>
  )
}
