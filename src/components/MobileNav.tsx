import * as React from "react"
import { ArrowRight, Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

interface Props {
  links: { label: string; href: string }[]
  current: string
}

export default function MobileNav({ links, current }: Props) {
  const [open, setOpen] = React.useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-pill" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-sm border-border bg-background p-6">
        <SheetHeader className="p-0">
          <SheetTitle className="font-heading text-lg">Menu</SheetTitle>
        </SheetHeader>
        <nav className="mt-6 grid gap-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={current === l.href ? "page" : undefined}
              className="rounded-2xl px-4 py-3 font-heading text-2xl font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto grid gap-3">
          <Button size="pill-lg" data-open="project" onClick={() => setOpen(false)}>
            Start a project <ArrowRight />
          </Button>
          <Button size="pill-lg" variant="outline" data-open="resume" onClick={() => setOpen(false)}>
            Request my resume
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
