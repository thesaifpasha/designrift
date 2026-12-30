"use client"

import { MinusIcon, PlusIcon } from "lucide-react"
import { useId, useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { PRODUCTS, type Product, type Stock } from "./dashboard-shop"
import { money } from "./format"
import { PRIMARY } from "./parts"

/** The dashboard's primary button, with a small form behind it. */
export function NewOrder({
  open,
  onOpenChange,
  product,
  onProductChange,
  stock,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product
  onProductChange: (product: Product) => void
  stock: Stock
  onCreate: (customer: string, product: Product, quantity: number) => void
}) {
  const id = useId()
  const [wanted, setWanted] = useState(1)
  const left = stock[product.name]
  const quantity = Math.min(wanted, left)

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={<Button className={PRIMARY} />}>
        <PlusIcon data-icon="inline-start" />
        New order
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 max-w-[calc(100vw-1rem)] gap-0 overflow-hidden p-0"
      >
        <div className={cn("flex items-end gap-2 p-4 pb-3", product.ground)}>
          <div className="min-w-0 flex-1">
            <PopoverTitle>New order</PopoverTitle>
            <p
              aria-live="polite"
              className="mt-1 headline text-5xl leading-none tabular-nums"
            >
              {money(product.price * quantity)}
            </p>
            <p className="mt-2 truncate">{product.name}</p>
          </div>
          <ProductArt name={product.name} className="-my-1 size-24 shrink-0" />
        </div>
        <form
          className="grid gap-4 p-4"
          onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            onCreate(String(form.get("customer")).trim(), product, quantity)
            setWanted(1)
            onOpenChange(false)
          }}
        >
          <fieldset className="grid grid-cols-7 gap-1.5">
            <legend className="sr-only">Product</legend>
            {PRODUCTS.map((entry) => (
              <label
                key={entry.name}
                title={entry.name}
                className="press cursor-pointer rounded-md bg-muted p-0.5 [--press:0.92] hover:bg-accent-hover has-checked:bg-primary-5 has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-40"
              >
                <input
                  type="radio"
                  name={`${id}-product`}
                  checked={entry === product}
                  disabled={stock[entry.name] < 1}
                  onChange={() => onProductChange(entry)}
                  className="sr-only"
                />
                <span className="sr-only">{entry.name}</span>
                <ProductArt name={entry.name} className="w-full" />
              </label>
            ))}
          </fieldset>
          <div className="grid grid-cols-[1fr_auto] items-end gap-3">
            <Field>
              <FieldLabel htmlFor={`${id}-customer`}>Customer</FieldLabel>
              <Input
                id={`${id}-customer`}
                name="customer"
                required
                pattern=".*\S.*"
                autoComplete="off"
                placeholder="Full name"
              />
            </Field>
            <div
              role="group"
              aria-label="Quantity"
              className="flex items-center"
            >
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="One less"
                disabled={quantity <= 1}
                onClick={() => setWanted(quantity - 1)}
              >
                <MinusIcon />
              </Button>
              <output className="w-8 text-center font-semibold tabular-nums">
                {quantity}
              </output>
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="One more"
                disabled={quantity >= left}
                onClick={() => setWanted(quantity + 1)}
              >
                <PlusIcon />
              </Button>
            </div>
          </div>
          <Button type="submit" className={PRIMARY}>
            Add order
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}
