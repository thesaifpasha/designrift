"use client"

import { useStaticSearch } from "fumadocs-core/search/client"
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from "fumadocs-ui/components/dialog/search"
import type { SharedProps } from "fumadocs-ui/contexts/search"

/** Finds everything in the docs. The texts load once, when it first opens. */
export default function DocsSearch(props: SharedProps) {
  const search = useStaticSearch({ from: "/docs/search.json" })
  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay className="bg-foreground/20 backdrop-blur-none dark:bg-background/70" />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  )
}
