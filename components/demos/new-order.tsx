"use client"

import { PlusIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { data } from "./data"
import { PRIMARY } from "./parts"

const names = data.topProducts.map((product) => product.name)

/** The dashboard's primary button, with a small form behind it. */
export function NewOrder({
  onCreate,
}: {
  onCreate: (
    customer: string,
    product: (typeof data.topProducts)[number]
  ) => void
}) {
  const [open, setOpen] = useState(false)
  const [product, setProduct] = useState(data.topProducts[0])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button className={PRIMARY} />}>
        <PlusIcon data-icon="inline-start" />
        New order
      </PopoverTrigger>
      <PopoverContent align="end">
        <PopoverTitle>New order</PopoverTitle>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            onCreate(String(form.get("customer")), product)
            setOpen(false)
          }}
        >
          <Field>
            <FieldLabel>Customer</FieldLabel>
            <Input name="customer" required placeholder="Full name" />
          </Field>
          <Field>
            <FieldLabel>Product</FieldLabel>
            <Select
              items={names}
              value={product.name}
              onValueChange={(value) =>
                setProduct(
                  data.topProducts.find(({ name }) => name === value) ?? product
                )
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {names.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Button type="submit" className={PRIMARY}>
            Add order
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}
