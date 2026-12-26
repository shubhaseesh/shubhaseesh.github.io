"use client";

import {
  Bell,
  CalendarPlus,
  ChevronDown,
  Copy,
  Link2,
  MailPlus,
  PanelRight,
  Search,
  Settings2,
  Share2,
  Trash2,
  UserPlus,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shadcn/alert-dialog";
import { Button } from "@/components/shadcn/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/shadcn/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/shadcn/hover-card";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import { Switch } from "@/components/shadcn/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn/tooltip";
import { AppFrame, Person, ScreenHeader, Scroll, StageTag } from "../kit";

export default function Overlays() {
  const [palette, setPalette] = useState(false);
  const [alerts, setAlerts] = useState({
    Replies: true,
    "Deals won": true,
    "Weekly summary": false,
  });

  return (
    <AppFrame name="Component library">
      <ScreenHeader
        title="Overlays"
        description="Things that open on top, and how they give focus back"
      />
      <Scroll>
        <div className="grid gap-x-8 @3xl/app:grid-cols-2 @3xl/app:px-7 px-5 py-3">
          <Specimen title="Dialog" text="Stops the page for one short job.">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Share2 aria-hidden />
                  Share view
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Share this view</DialogTitle>
                  <DialogDescription>People with the link can look, not change.</DialogDescription>
                </DialogHeader>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    aria-label="Link"
                    value="petalstudio.example/v/hot-leads"
                    onFocus={(event) => event.target.select()}
                  />
                  <Button
                    size="icon"
                    aria-label="Copy link"
                    onClick={() => toast.success("Link copied")}
                  >
                    <Copy aria-hidden />
                  </Button>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Done</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </Specimen>

          <Specimen title="Alert dialog" text="Asks first, and only for what cannot be undone.">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">
                  <Trash2 aria-hidden />
                  Delete segment
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “Quiet for 30 days”?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Two campaigns use this segment and will stop. The contacts in it stay.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction onClick={() => toast.success("Segment deleted")}>
                    Delete segment
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </Specimen>

          <Specimen title="Sheet" text="Details from the side, with the list still in view.">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">
                  <PanelRight aria-hidden />
                  Open details
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Coorg Coffee Traders</SheetTitle>
                  <SheetDescription>Karthik Gowda, Madikeri</SheetDescription>
                </SheetHeader>
                <dl className="grid grid-cols-2 gap-y-4 px-4 text-sm">
                  <dt className="text-muted-foreground">Stage</dt>
                  <dd>
                    <StageTag stage="Proposal" />
                  </dd>
                  <dt className="text-muted-foreground">Value</dt>
                  <dd className="font-medium">₹5,50,000</dd>
                  <dt className="text-muted-foreground">Owner</dt>
                  <dd className="flex items-center gap-2">
                    <Person name="Kabir Mehta" size="sm" />
                    Kabir Mehta
                  </dd>
                  <dt className="text-muted-foreground">Next step</dt>
                  <dd>Finance decides on Friday</dd>
                </dl>
              </SheetContent>
            </Sheet>
          </Specimen>

          <Specimen title="Command palette" text="Every page and action, a few letters away.">
            <Button variant="outline" onClick={() => setPalette(true)}>
              <Search aria-hidden />
              Search or run
            </Button>
            <CommandDialog open={palette} onOpenChange={setPalette}>
              <CommandInput placeholder="Try “invite” or “export”" />
              <CommandList>
                <CommandEmpty>Nothing by that name.</CommandEmpty>
                <CommandGroup heading="Actions">
                  {(
                    [
                      ["Invite a teammate", UserPlus, "I"],
                      ["New campaign", MailPlus, "N"],
                      ["Schedule a call", CalendarPlus, "C"],
                      ["Export contacts", Copy, "E"],
                      ["Open settings", Settings2, "S"],
                    ] as const
                  ).map(([label, Icon, key]) => (
                    <CommandItem
                      key={label}
                      onSelect={() => {
                        setPalette(false);
                        toast(label);
                      }}
                    >
                      <Icon aria-hidden />
                      {label}
                      <CommandShortcut>{key}</CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </CommandDialog>
          </Specimen>

          <Specimen title="Menu" text="More actions, with a second level when there are many.">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Actions
                  <ChevronDown aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-52">
                <DropdownMenuItem onSelect={() => toast("Duplicated")}>
                  <Copy aria-hidden />
                  Duplicate
                  <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Assign to</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {["Aditi Sharma", "Kabir Mehta", "Nisha Thomas"].map((name) => (
                      <DropdownMenuItem key={name} onSelect={() => toast(`Assigned to ${name}`)}>
                        <Person name={name} size="sm" />
                        {name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => toast("Archived")}>
                  <Trash2 aria-hidden />
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </Specimen>

          <Specimen title="Popover" text="A small form that stays next to what it changes.">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Bell aria-hidden />
                  Notifications ({Object.values(alerts).filter(Boolean).length})
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 space-y-3.5">
                {Object.entries(alerts).map(([name, on]) => (
                  <div key={name} className="flex items-center justify-between">
                    <Label htmlFor={`alert-${name}`}>{name}</Label>
                    <Switch
                      id={`alert-${name}`}
                      checked={on}
                      onCheckedChange={(next) => setAlerts({ ...alerts, [name]: next })}
                    />
                  </div>
                ))}
              </PopoverContent>
            </Popover>
          </Specimen>

          <Specimen title="Hover card" text="A quick look at a person without leaving the page.">
            <HoverCard openDelay={150}>
              <HoverCardTrigger asChild>
                <Button variant="link" className="px-0 underline">
                  Meera Nair
                </Button>
              </HoverCardTrigger>
              <HoverCardContent className="flex gap-3">
                <Person name="Meera Nair" size="lg" />
                <div className="text-sm">
                  <p className="font-semibold">Meera Nair</p>
                  <p className="text-muted-foreground">Backwater Stays, Kochi</p>
                  <p className="mt-2">Asked for pricing on 12 rooms.</p>
                </div>
              </HoverCardContent>
            </HoverCard>
          </Specimen>

          <Specimen title="Tooltip" text="Names an icon. Never holds anything you must read.">
            <div className="flex gap-1">
              {(
                [
                  ["Copy link", Link2],
                  ["Add a person", UserPlus],
                  ["Settings", Settings2],
                ] as const
              ).map(([label, Icon]) => (
                <Tooltip key={label}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={label}
                      onClick={() => toast(label)}
                    >
                      <Icon aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{label}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </Specimen>
        </div>
      </Scroll>
    </AppFrame>
  );
}

function Specimen({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b py-5">
      <div className="min-w-44 flex-1">
        <h4 className="font-semibold">{title}</h4>
        <p className="text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
