"use client";

import {
  Check,
  ChevronsUpDown,
  GitBranch,
  type LucideIcon,
  MessageCircle,
  Pencil,
  StickyNote,
  UserPlus,
  UserRound,
  Waypoints,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/shadcn/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/shadcn/command";
import { Input } from "@/components/shadcn/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { Textarea } from "@/components/shadcn/textarea";
import { cn } from "@/lib/cn";
import {
  type Activity,
  type Channel,
  type Contact,
  channels,
  dayLabel,
  firstName,
  money,
  type Owner,
  owners,
  stages,
  tags,
} from "../../platform/model";
import { stageMeta } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { AppFrame, ChannelTag, Person, ScreenHeader, Scroll } from "../kit";
import { useStrip } from "../strip";

export default function RecordScreen() {
  const contacts = usePlatform((state) => state.contacts);
  const id = usePlatform((state) => state.openContact);
  const update = usePlatform((state) => state.updateContact);
  const talk = usePlatform((state) => state.showConversation);
  const { go } = useStrip();
  const contact = contacts.find((item) => item.id === (id ?? "c10")) ?? contacts[0];

  if (!contact) {
    return (
      <AppFrame name="CRM">
        <ScreenHeader title="Contact record" />
        <p className="p-8 text-muted-foreground">
          Every contact has been deleted. Reset the sample data to bring them back.
        </p>
      </AppFrame>
    );
  }

  return (
    <AppFrame name="CRM">
      <ScreenHeader title="Contact record" description={contact.company}>
        <ContactPicker contact={contact} />
        <Button
          onClick={() => {
            talk(contact.id);
            go("inbox");
          }}
        >
          <MessageCircle aria-hidden />
          Message
        </Button>
      </ScreenHeader>
      <Scroll>
        <div className="grid min-h-full grid-cols-1 content-start @4xl/app:content-stretch @4xl/app:grid-cols-[19rem_minmax(0,1fr)]">
          <Profile key={contact.id} contact={contact} />
          <div className="min-w-0 space-y-6 p-4 @3xl/app:p-6">
            <Stages contact={contact} onPick={(stage) => update(contact.id, { stage })} />
            <History key={contact.id} contact={contact} />
          </div>
        </div>
      </Scroll>
    </AppFrame>
  );
}

function ContactPicker({ contact }: { contact: Contact }) {
  const contacts = usePlatform((state) => state.contacts);
  const show = usePlatform((state) => state.showContact);
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label="Switch to another contact">
          Switch
          <ChevronsUpDown aria-hidden className="opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        <Command>
          <CommandInput placeholder="Find a contact" />
          <CommandList>
            <CommandEmpty>Nobody by that name.</CommandEmpty>
            <CommandGroup>
              {contacts.map((item) => (
                <CommandItem
                  key={item.id}
                  value={`${item.name} ${item.company} ${item.id}`}
                  onSelect={() => {
                    show(item.id);
                    setOpen(false);
                  }}
                >
                  <Person name={item.name} size="sm" />
                  <span className="truncate">
                    {item.name} <span className="text-muted-foreground">{item.company}</span>
                  </span>
                  {item.id === contact.id && <Check aria-hidden className="ml-auto" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function Profile({ contact }: { contact: Contact }) {
  const update = usePlatform((state) => state.updateContact);
  const setTag = usePlatform((state) => state.setTag);
  return (
    <aside className="border-b p-4 @3xl/app:p-6 @4xl/app:border-r @4xl/app:border-b-0">
      <Person name={contact.name} className="size-16 [&_*]:text-xl" />
      <h4 className="mt-3 font-semibold text-xl leading-tight">{contact.name}</h4>
      <p className="text-muted-foreground">
        {contact.company}, {contact.city}
      </p>

      <dl className="mt-5 space-y-0.5">
        <Row label="Value">
          <Editable
            label="Deal value"
            type="number"
            value={String(contact.value)}
            display={money(contact.value)}
            onSave={(value) => update(contact.id, { value: Math.max(0, Number(value) || 0) })}
          />
        </Row>
        <Row label="Email">
          <Editable
            label="Email"
            type="email"
            value={contact.email}
            onSave={(email) => update(contact.id, { email })}
          />
        </Row>
        <Row label="Phone">
          <Editable
            label="Phone"
            type="tel"
            value={contact.phone}
            onSave={(phone) => update(contact.id, { phone })}
          />
        </Row>
        <Row label="Owner">
          <InlineSelect
            label="Owner"
            value={contact.owner}
            options={owners}
            onChange={(owner) => update(contact.id, { owner: owner as Owner })}
          />
        </Row>
        <Row label="Prefers">
          <InlineSelect
            label="Preferred channel"
            value={contact.channel}
            options={channels}
            onChange={(channel) => update(contact.id, { channel: channel as Channel })}
          />
        </Row>
      </dl>

      <fieldset className="mt-5">
        <legend className="mb-2 text-muted-foreground">Tags</legend>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const on = contact.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={on}
                onClick={() => setTag([contact.id], tag, !on)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 font-medium text-xs transition-colors",
                  on
                    ? "border-transparent bg-field text-on-field"
                    : "border-dashed border-input text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {on && <Check aria-hidden className="size-3" />}
                {tag}
              </button>
            );
          })}
        </div>
      </fieldset>
    </aside>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-h-9 grid-cols-[4.5rem_minmax(0,1fr)] items-center">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Text that turns into a field when pressed. Enter or leaving saves, Escape puts it back. */
function Editable({
  label,
  value,
  display = value,
  type,
  onSave,
}: {
  label: string;
  value: string;
  display?: string;
  type: string;
  onSave: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  if (draft === null) {
    return (
      <button
        type="button"
        onClick={() => setDraft(value)}
        className="group flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left font-medium hover:bg-accent"
      >
        <span className="truncate">{display}</span>
        <span className="sr-only">Edit {label}</span>
        <Pencil
          aria-hidden
          className="ml-auto size-3.5 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
      </button>
    );
  }
  const save = () => {
    if (draft.trim() && draft !== value) onSave(draft.trim());
    setDraft(null);
  };
  return (
    <Input
      autoFocus
      aria-label={label}
      type={type}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === "Enter") save();
        if (event.key === "Escape") {
          event.preventDefault();
          setDraft(null);
        }
      }}
      className="h-8 px-2"
    />
  );
}

function InlineSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        size="sm"
        aria-label={label}
        className="w-full border-transparent px-2 font-medium shadow-none hover:bg-accent dark:bg-transparent"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Stages({
  contact,
  onPick,
}: {
  contact: Contact;
  onPick: (stage: Contact["stage"]) => void;
}) {
  const at = stages.indexOf(contact.stage);
  return (
    <fieldset>
      <legend className="mb-2 text-muted-foreground">
        Deal stage: {stageMeta[contact.stage].hint.toLowerCase()}
      </legend>
      <div className="flex gap-1 overflow-x-auto p-0.5">
        {stages.map((stage, index) => {
          const passed = contact.stage !== "Lost" ? index < at : false;
          const on = index === at;
          return (
            <button
              key={stage}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(stage)}
              className="group min-w-24 flex-1 cursor-pointer rounded-md text-left"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-colors",
                  on || passed ? stageMeta[stage].dot : "bg-secondary group-hover:bg-input",
                )}
              />
              <span className={cn("mt-1.5 block", on ? "font-semibold" : "text-muted-foreground")}>
                {stage}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

const kinds: Record<Activity["kind"], LucideIcon> = {
  added: UserPlus,
  stage: Waypoints,
  note: StickyNote,
  message: MessageCircle,
  workflow: GitBranch,
  owner: UserRound,
};

function History({ contact }: { contact: Contact }) {
  const today = usePlatform((state) => state.today);
  const activity = usePlatform((state) => state.activity);
  const notes = usePlatform((state) => state.notes);
  const messages = usePlatform((state) => state.messages);
  const addNote = usePlatform((state) => state.addNote);
  const [draft, setDraft] = useState("");
  const mine = <T extends { contactId: string }>(list: T[]) =>
    list.filter((item) => item.contactId === contact.id);
  const events = mine(activity).sort((a, b) => b.day - a.day);
  const written = mine(notes);
  const planned = mine(messages).filter((message) => message.status === "scheduled");

  return (
    <Tabs defaultValue="timeline">
      <TabsList variant="line">
        <TabsTrigger value="timeline">Timeline</TabsTrigger>
        <TabsTrigger value="notes">Notes ({written.length})</TabsTrigger>
        <TabsTrigger value="planned">Planned messages ({planned.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="timeline" className="pt-4">
        <ol>
          {events.map((event, index) => {
            const Icon = kinds[event.kind];
            return (
              <li key={event.id} className="relative flex gap-3 pb-5">
                {index < events.length - 1 && (
                  <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />
                )}
                <span className="grid size-8 shrink-0 place-items-center rounded-full border bg-background">
                  <Icon aria-hidden className="size-4 text-muted-foreground" />
                </span>
                <div>
                  <p className="font-medium">{event.text}</p>
                  <p className="text-muted-foreground">{dayLabel(event.day, today)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </TabsContent>

      <TabsContent value="notes" className="space-y-3 pt-4">
        <form
          className="rounded-lg border focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            addNote(contact.id, draft.trim());
            setDraft("");
          }}
        >
          <Textarea
            aria-label={`Note about ${contact.name}`}
            placeholder={`What should the team know about ${firstName(contact.name)}?`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="resize-none border-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <div className="flex justify-end p-2">
            <Button type="submit" size="sm" disabled={!draft.trim()}>
              Save note
            </Button>
          </div>
        </form>
        {written.map((note) => (
          <article key={note.id} className="rounded-lg bg-subtle p-3">
            <p>{note.text}</p>
            <p className="mt-1 text-muted-foreground text-xs">{dayLabel(note.day, today)}</p>
          </article>
        ))}
        {written.length === 0 && <p className="text-muted-foreground">No notes yet.</p>}
      </TabsContent>

      <TabsContent value="planned" className="space-y-3 pt-4">
        {planned.map((message) => (
          <article key={message.id} className="rounded-lg border p-3">
            <div className="mb-1.5 flex items-center gap-2">
              <ChannelTag channel={message.channel} />
              <span className="text-muted-foreground">
                {dayLabel(message.day, today)}, from {message.via}
              </span>
            </div>
            <p>{message.text}</p>
          </article>
        ))}
        {planned.length === 0 && (
          <p className="text-muted-foreground">
            Nothing planned. Move the deal to Contacted or Proposal to start a workflow.
          </p>
        )}
      </TabsContent>
    </Tabs>
  );
}
