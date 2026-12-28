"use client"

import {
  ArchiveIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CopyIcon,
  InfoIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  RowsIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"
import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { Initials, PRIMARY, SECONDARY, STATUSES, StatusBadge } from "./parts"

function Group({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={cn("grid content-start gap-4 p-5", className)}>
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}

const row = "flex flex-wrap items-center gap-2"

function Buttons() {
  return (
    <Group title="Buttons">
      <div className={row}>
        <Button className={PRIMARY}>Save</Button>
        <Button variant="secondary" className={SECONDARY}>
          Share
        </Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <div className={row}>
        <Button disabled>Disabled</Button>
        <Button className={PRIMARY} aria-busy>
          <Spinner data-icon="inline-start" />
          Saving
        </Button>
        <Button size="sm" className={PRIMARY}>
          Small
        </Button>
        <Button size="lg" className={PRIMARY}>
          Large
        </Button>
      </div>
    </Group>
  )
}

const VIEWS = [
  { value: "grid", label: "Grid", icon: LayoutGridIcon },
  { value: "list", label: "List", icon: ListIcon },
  { value: "rows", label: "Compact rows", icon: RowsIcon },
]

function Menus() {
  const [listed, setListed] = useState(true)
  return (
    <Group title="Menu and tooltips">
      <div className={row}>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            Actions
            <ChevronDownIcon data-icon="inline-end" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-48">
            <DropdownMenuItem>
              <PencilIcon />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CopyIcon />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem>
              <ArchiveIcon />
              Archive
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={listed}
              onCheckedChange={setListed}
            >
              Show in shop
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash2Icon />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ToggleGroup
          aria-label="View"
          variant="outline"
          spacing={0}
          deselectable={false}
          defaultValue={["grid"]}
        >
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <Tooltip key={value}>
              <TooltipTrigger
                render={
                  <ToggleGroupItem
                    value={value}
                    aria-label={label}
                    // The tooltip sits after it, so :last-child misses it.
                    className="last-of-type:rounded-r-md!"
                  />
                }
              >
                <Icon />
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>
      </div>
    </Group>
  )
}

function Badges() {
  return (
    <Group title="Badges">
      <div className={row}>
        <Badge>New</Badge>
        <Badge variant="secondary">Draft</Badge>
        <Badge variant="outline">Archived</Badge>
        {STATUSES.map(({ value }) => (
          <StatusBadge key={value} status={value} />
        ))}
      </div>
    </Group>
  )
}

function People() {
  const shown = data.team.slice(0, 5)
  return (
    <Group title="Avatars">
      <div className="flex items-center gap-3">
        <AvatarGroup className="-space-x-1.5">
          {shown.map(({ name, initials }) => (
            <Initials key={name} label={name} className="text-[0.6875rem]">
              {initials}
            </Initials>
          ))}
          <AvatarGroupCount>
            +{data.team.length - shown.length}
          </AvatarGroupCount>
        </AvatarGroup>
        <p className="text-sm text-muted-foreground">
          {data.team.length} on the team
        </p>
      </div>
    </Group>
  )
}

const CATEGORIES = ["Ceramics", "Linen", "Lamps", "Kitchen"]

function Fields() {
  const [price, setPrice] = useState("18.00")
  const invalid = !(Number(price) > 0)
  return (
    <Group title="Fields">
      <Field>
        <FieldLabel>Product name</FieldLabel>
        <Input defaultValue="Stoneware mug" />
      </Field>
      <div className="grid gap-4 @sm:grid-cols-2">
        <Field>
          <FieldLabel>Category</FieldLabel>
          <Select items={CATEGORIES} defaultValue="Ceramics">
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field data-invalid={invalid}>
          <FieldLabel>Price</FieldLabel>
          <InputGroup>
            <InputGroupAddon>$</InputGroupAddon>
            <InputGroupInput
              inputMode="decimal"
              value={price}
              aria-invalid={invalid}
              onChange={(event) => setPrice(event.target.value)}
            />
          </InputGroup>
          {invalid && <FieldError>Enter a price above zero.</FieldError>}
        </Field>
      </div>
    </Group>
  )
}

const SPEEDS = [
  { value: "standard", label: "Standard, 3 to 5 days" },
  { value: "express", label: "Express, next day" },
]

function Choices() {
  return (
    <Group title="Choices">
      <div className="grid gap-3">
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel>Track stock</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox />
          <FieldLabel>Sell when out of stock</FieldLabel>
        </Field>
      </div>
      <RadioGroup aria-label="Delivery" defaultValue="standard">
        {SPEEDS.map(({ value, label }) => (
          <Field key={value} orientation="horizontal">
            <RadioGroupItem value={value} />
            <FieldLabel>{label}</FieldLabel>
          </Field>
        ))}
      </RadioGroup>
      <Field orientation="horizontal">
        <FieldLabel>Gift wrapping</FieldLabel>
        <Switch defaultChecked />
      </Field>
    </Group>
  )
}

function Ranges() {
  const [level, setLevel] = useState(12)
  return (
    <Group title="Slider and progress">
      <Field>
        <div className="flex justify-between gap-4">
          <FieldLabel>Low stock warning</FieldLabel>
          <span className="text-sm text-muted-foreground tabular-nums">
            {level} pieces
          </span>
        </div>
        <Slider
          max={40}
          value={[level]}
          onValueChange={(value) => setLevel([value].flat()[0])}
          className="[&_[data-slot=slider-thumb]]:bg-background"
        />
      </Field>
      <Progress value={75}>
        <ProgressLabel>Packed today</ProgressLabel>
        <ProgressValue />
      </Progress>
    </Group>
  )
}

const DETAILS = [
  {
    value: "details",
    label: "Details",
    text: "Thrown by hand, holds 12 ounces. The glaze pools a little differently on every mug.",
  },
  {
    value: "care",
    label: "Care",
    text: "Safe in the dishwasher and the microwave. Let it cool before you rinse it.",
  },
  {
    value: "delivery",
    label: "Delivery",
    text: "Leaves the workshop within two working days, wrapped in paper.",
  },
]

function Panels() {
  return (
    <Group title="Tabs">
      <Tabs defaultValue="details" className="gap-3">
        <TabsList className="w-full">
          {DETAILS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {DETAILS.map(({ value, text }) => (
          <TabsContent
            key={value}
            value={value}
            className="min-h-10 text-muted-foreground"
          >
            {text}
          </TabsContent>
        ))}
      </Tabs>
    </Group>
  )
}

const ALERTS = [
  {
    title: "Changes saved",
    text: "Customers see the new price now.",
    icon: CircleCheckIcon,
    className:
      "border-success/40 bg-success/10 text-success-foreground dark:bg-success/30",
  },
  {
    title: "Stock is running low",
    text: "8 stoneware mugs left.",
    icon: TriangleAlertIcon,
    className:
      "border-warning/50 bg-warning/15 text-warning-foreground dark:bg-warning/30",
  },
  {
    title: "Courier comes at 3 PM",
    text: "Pack 6 more orders before then.",
    icon: InfoIcon,
    className: "border-info/40 bg-info/10 text-info-foreground dark:bg-info/30",
  },
  {
    title: "Payment failed",
    text: "Ask the customer for another card.",
    icon: CircleAlertIcon,
    className: "border-destructive/40 bg-destructive/5 text-destructive",
  },
]

function Alerts() {
  return (
    <Group title="Alerts">
      <div className="grid gap-2.5">
        {ALERTS.map(({ title, text, icon: Icon, className }) => (
          <Alert key={title} role="note" className={className}>
            <Icon />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription className="text-foreground">
              {text}
            </AlertDescription>
          </Alert>
        ))}
      </div>
    </Group>
  )
}

/** Every core control on one sheet, in three columns when there is room. */
export function KitDemo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="h-full overflow-y-auto">
        <div className="grid min-h-full @3xl:grid-cols-2 @6xl:grid-cols-3">
          <div className="@container divide-y">
            <Buttons />
            <Menus />
            <Badges />
            <People />
          </div>
          <div className="@container divide-y border-t bg-card text-card-foreground @3xl:border-t-0 @3xl:border-l">
            <Fields />
            <Choices />
            <Ranges />
          </div>
          <div className="divide-y border-t @3xl:col-span-2 @3xl:grid @3xl:grid-cols-2 @3xl:divide-x @3xl:divide-y-0 @6xl:col-span-1 @6xl:block @6xl:divide-x-0 @6xl:divide-y @6xl:border-t-0 @6xl:border-l">
            <Panels />
            <Alerts />
          </div>
        </div>
      </div>
    </div>
  )
}
