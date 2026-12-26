"use client";

import {
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Clock, MoreHorizontal, Plus, Search } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import {
  Dialog,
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
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn/tooltip";
import { cn } from "@/lib/cn";
import {
  type Contact,
  dayLabel,
  type Owner,
  owners,
  type Stage,
  shortMoney,
  stages,
} from "../../platform/model";
import { ChannelIcon, stageMeta } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { AppFrame, Dot, Person, ScreenHeader, Scroll } from "../kit";
import { useStrip } from "../strip";

/** The pointer decides first, so a card lands in the column under the cursor. */
const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

const total = (list: Contact[]) => list.reduce((sum, contact) => sum + contact.value, 0);

export default function Pipeline() {
  const contacts = usePlatform((state) => state.contacts);
  const update = usePlatform((state) => state.updateContact);
  const [query, setQuery] = useState("");
  const [owner, setOwner] = useState<Owner | null>(null);
  const [dragged, setDragged] = useState<Contact | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // On touch a short hold picks the card up, so a swipe still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const text = query.trim().toLowerCase();
  const visible = contacts.filter(
    (contact) =>
      (!owner || contact.owner === owner) &&
      `${contact.name} ${contact.company} ${contact.city}`.toLowerCase().includes(text),
  );
  const open = visible.filter(({ stage }) => stage !== "Won" && stage !== "Lost");

  const drop = ({ active, over }: DragEndEvent) => {
    setDragged(null);
    const contact = contacts.find((item) => item.id === active.id);
    if (contact && over && contact.stage !== over.id) {
      update(contact.id, { stage: over.id as Stage });
    }
  };

  return (
    <AppFrame name="CRM" aside={<Goal contacts={contacts} />}>
      <ScreenHeader
        title="Pipeline"
        description={`${open.length} open deals worth ${shortMoney(total(open))}`}
      >
        <div className="relative @max-3xl/app:order-last @max-3xl/app:w-full">
          <Search
            aria-hidden
            className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-2.5 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search deals"
            placeholder="Search deals"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="@3xl/app:w-48 pl-8"
          />
        </div>
        <fieldset className="flex -space-x-1.5">
          <legend className="sr-only">Filter by owner</legend>
          {owners.map((name) => (
            <Tooltip key={name}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`Only ${name}`}
                  aria-pressed={owner === name}
                  onClick={() => setOwner(owner === name ? null : name)}
                  className={cn(
                    "cursor-pointer rounded-full bg-background ring-2 ring-background transition hover:z-10 hover:-translate-y-0.5",
                    owner === name && "z-10 ring-ring",
                    owner && owner !== name && "opacity-50",
                  )}
                >
                  <Person name={name} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{name}</TooltipContent>
            </Tooltip>
          ))}
        </fieldset>
        <NewDeal />
      </ScreenHeader>

      <DndContext
        id="showcase-pipeline"
        sensors={sensors}
        collisionDetection={collision}
        // Only the board may scroll while dragging. Without this the whole strip slides away.
        autoScroll={{ canScroll: (element) => element.hasAttribute("data-board") }}
        onDragStart={({ active }) =>
          setDragged(contacts.find((item) => item.id === active.id) ?? null)
        }
        onDragEnd={drop}
        onDragCancel={() => setDragged(null)}
      >
        <Scroll data-board className="bg-subtle/60">
          <div className="flex h-full min-w-max gap-3 p-3 @3xl/app:p-4">
            {stages.map((stage) => (
              <Column
                key={stage}
                stage={stage}
                deals={visible.filter((contact) => contact.stage === stage)}
              />
            ))}
          </div>
        </Scroll>
        {typeof document !== "undefined" &&
          createPortal(
            <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
              {dragged && (
                <div className="rotate-2 cursor-grabbing rounded-lg text-foreground text-sm leading-normal shadow-2xl ring-2 ring-ring">
                  <DealBody contact={dragged} />
                </div>
              )}
            </DragOverlay>,
            document.body,
          )}
      </DndContext>
    </AppFrame>
  );
}

const target = 3_000_000;

function Goal({ contacts }: { contacts: Contact[] }) {
  const won = total(contacts.filter((contact) => contact.stage === "Won"));
  const share = Math.min(100, Math.round((won / target) * 100));
  return (
    <div className="rounded-lg border bg-background p-3">
      <p className="text-muted-foreground text-xs">Won this quarter</p>
      <p className="mt-0.5 font-semibold text-lg tabular-nums">{shortMoney(won)}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-stage-won transition-[width] duration-500"
          style={{ width: `${share}%` }}
        />
      </div>
      <p className="mt-1.5 text-muted-foreground text-xs">
        {share}% of {shortMoney(target)}
      </p>
    </div>
  );
}

function Column({ stage, deals }: { stage: Stage; deals: Contact[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <section
      ref={setNodeRef}
      aria-label={`${stage} deals`}
      className={cn(
        "flex w-60 flex-col rounded-lg transition-colors",
        isOver && "bg-accent ring-2 ring-ring",
      )}
    >
      <header className="flex items-center gap-2 px-2 py-2">
        <Dot className={stageMeta[stage].dot} />
        <h4 className="font-semibold">{stage}</h4>
        <span className="text-muted-foreground tabular-nums">{deals.length}</span>
        <span className="ml-auto text-muted-foreground tabular-nums">
          {shortMoney(total(deals))}
        </span>
      </header>
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-1">
        {deals.map((contact) => (
          <Deal key={contact.id} contact={contact} />
        ))}
        {deals.length === 0 && (
          <li className="rounded-lg border border-input border-dashed py-8 text-center text-muted-foreground">
            No deals here
          </li>
        )}
      </ul>
    </section>
  );
}

function Deal({ contact }: { contact: Contact }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: contact.id });
  return (
    <li ref={setNodeRef} className={cn("relative", isDragging && "opacity-35")}>
      {/* biome-ignore lint/a11y/useSemanticElements: the whole card is the drag handle and holds other content */}
      <div
        {...listeners}
        {...attributes}
        role="button"
        tabIndex={0}
        aria-roledescription="draggable deal"
        className="cursor-grab touch-manipulation rounded-lg transition-shadow hover:shadow-md"
      >
        <DealBody contact={contact} />
      </div>
      <DealMenu contact={contact} />
    </li>
  );
}

function DealBody({ contact }: { contact: Contact }) {
  const today = usePlatform((state) => state.today);
  const last = usePlatform(
    (state) => state.activity.find((item) => item.contactId === contact.id)?.day,
  );
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="pr-7 font-semibold">{contact.company}</p>
      <p className="truncate text-muted-foreground">
        {contact.name}, {contact.city}
      </p>
      {contact.tags.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-1">
          {contact.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className={tag === "Hot lead" ? "bg-field/60" : ""}
            >
              {tag}
            </Badge>
          ))}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <span className="font-semibold tabular-nums">{shortMoney(contact.value)}</span>
        <ChannelIcon channel={contact.channel} />
        <span className="ml-auto flex items-center gap-1 text-muted-foreground text-xs">
          <Clock aria-hidden className="size-3" />
          {last === undefined ? "New" : dayLabel(last, today)}
        </span>
        <Person name={contact.owner} size="sm" />
      </div>
    </div>
  );
}

function DealMenu({ contact }: { contact: Contact }) {
  const { go } = useStrip();
  const update = usePlatform((state) => state.updateContact);
  const show = usePlatform((state) => state.showContact);
  const talk = usePlatform((state) => state.showConversation);
  const left = useRef(false);
  const leave = (screen: string) => {
    left.current = true;
    go(screen);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute top-1.5 right-1.5 text-muted-foreground"
          aria-label={`Actions for ${contact.name}`}
        >
          <MoreHorizontal aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-44"
        // Handing focus back to this card would pull the strip back with it.
        onCloseAutoFocus={(event) => {
          if (left.current) event.preventDefault();
          left.current = false;
        }}
      >
        <DropdownMenuItem
          onSelect={() => {
            show(contact.id);
            leave("record");
          }}
        >
          Open record
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            talk(contact.id);
            leave("inbox");
          }}
        >
          Send a message
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Move to</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={contact.stage}
          onValueChange={(stage) => update(contact.id, { stage: stage as Stage })}
        >
          {stages.map((stage) => (
            <DropdownMenuRadioItem key={stage} value={stage}>
              {stage}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NewDeal() {
  const add = usePlatform((state) => state.addContact);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("New");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (key: string) => String(form.get(key) ?? "").trim();
    add({
      name: read("name"),
      company: read("company"),
      city: read("city") || "Bengaluru",
      value: Number(read("value")) || 0,
      email: `${read("name").toLowerCase().replace(/\s+/g, ".")}@example.com`,
      phone: "+91 90000 00000",
      stage,
      owner: owners[0],
      channel: "WhatsApp",
    });
    toast.success(`${read("company")} added to ${stage}`);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden />
          New deal
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New deal</DialogTitle>
          <DialogDescription>It appears at the top of the stage you choose.</DialogDescription>
        </DialogHeader>
        <form id="new-deal" onSubmit={submit} className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="deal-name">Contact name</Label>
            <Input id="deal-name" name="name" required autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="deal-company">Company</Label>
            <Input id="deal-company" name="company" required autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="deal-city">City</Label>
            <Input id="deal-city" name="city" placeholder="Bengaluru" autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="deal-value">Value in ₹</Label>
            <Input id="deal-value" name="value" type="number" min={1} required />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="deal-stage">Stage</Label>
            <Select value={stage} onValueChange={(value) => setStage(value as Stage)}>
              <SelectTrigger id="deal-stage" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stages.map((item) => (
                  <SelectItem key={item} value={item}>
                    <Dot className={stageMeta[item].dot} />
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" form="new-deal">
            Add deal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
