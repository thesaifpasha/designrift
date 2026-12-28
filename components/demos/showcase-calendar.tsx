"use client"

import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { Tile } from "./showcase-tiles"

export type SaleDays = [string, string] | null

export function CalendarTile({
  range,
  onRangeChange,
  className,
}: {
  range: SaleDays
  onRangeChange: (range: SaleDays) => void
  className?: string
}) {
  return (
    <Tile className={className}>
      <Calendar
        mode="range"
        // It renders data-mode="range", which our light and dark wrappers match.
        className="bg-transparent text-inherit"
        defaultMonth="2026-10"
        value={range}
        onValueChange={(value) =>
          onRangeChange(Array.isArray(value) ? [value[0], value[1]] : null)
        }
      >
        <div className="flex items-center justify-between">
          <CalendarHeading className="font-semibold" />
          <div className="-mr-1.5 flex">
            <CalendarPrevious
              render={<Button variant="ghost" size="icon-sm" />}
            >
              <ChevronLeftIcon aria-hidden />
            </CalendarPrevious>
            <CalendarNext render={<Button variant="ghost" size="icon-sm" />}>
              <ChevronRightIcon aria-hidden />
            </CalendarNext>
          </div>
        </div>
        <CalendarGrid className="mt-2 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1">
          <CalendarWeekdays>
            {(index) => (
              <CalendarWeekday
                index={index}
                className="h-6 text-xs font-normal text-muted-foreground"
              >
                {({ label }) => label.slice(0, 2)}
              </CalendarWeekday>
            )}
          </CalendarWeekdays>
          <CalendarWeeks>
            {(cell) => (
              <CalendarDay
                value={cell.date}
                className="h-7 cursor-pointer rounded-md text-center text-sm tabular-nums outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-outside:text-muted-foreground data-range-end:bg-primary data-range-end:font-medium data-range-end:text-primary-foreground data-range-middle:rounded-none data-range-middle:bg-accent data-range-middle:text-accent-foreground data-range-start:bg-primary data-range-start:font-medium data-range-start:text-primary-foreground"
              />
            )}
          </CalendarWeeks>
        </CalendarGrid>
      </Calendar>
    </Tile>
  )
}
