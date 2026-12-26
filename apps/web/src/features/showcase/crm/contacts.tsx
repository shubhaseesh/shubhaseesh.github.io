"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Columns3,
  Download,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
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
import { Checkbox } from "@/components/shadcn/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Input } from "@/components/shadcn/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/table";
import { cn } from "@/lib/cn";
import { type Contact, dayLabel, money, stages } from "../../platform/model";
import { stageMeta } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { AppFrame, ChannelTag, Dot, Person, ScreenHeader, Segmented, StageTag } from "../kit";
import { useStrip } from "../strip";

const columns = [
  { key: "name", label: "Contact", sort: (contact: Contact) => contact.name },
  { key: "stage", label: "Stage", sort: (contact: Contact) => stages.indexOf(contact.stage) },
  { key: "value", label: "Value", sort: (contact: Contact) => contact.value },
  { key: "channel", label: "Prefers", sort: (contact: Contact) => contact.channel },
  { key: "owner", label: "Owner", sort: (contact: Contact) => contact.owner },
  { key: "city", label: "City", sort: (contact: Contact) => contact.city },
  { key: "added", label: "Added", sort: (contact: Contact) => contact.added },
] as const;
type Key = (typeof columns)[number]["key"];

const views: Record<string, (contact: Contact) => boolean> = {
  Everyone: () => true,
  "Hot leads": (contact) => contact.tags.includes("Hot lead"),
  "Above ₹2L": (contact) => contact.value > 200_000,
  Customers: (contact) => contact.stage === "Won",
};

export default function Contacts() {
  const contacts = usePlatform((state) => state.contacts);
  const today = usePlatform((state) => state.today);
  const move = usePlatform((state) => state.updateContacts);
  const remove = usePlatform((state) => state.removeContacts);
  const show = usePlatform((state) => state.showContact);
  const { go } = useStrip();

  const [view, setView] = useState("Everyone");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: Key; down: boolean }>({ key: "value", down: true });
  const [hidden, setHidden] = useState<Key[]>([]);
  const [picked, setPicked] = useState<string[]>([]);

  const rule = columns.find((column) => column.key === sort.key)?.sort ?? columns[0].sort;
  const rows = contacts
    .filter(views[view] ?? (() => true))
    .filter((contact) =>
      `${contact.name} ${contact.company} ${contact.city} ${contact.email}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const [x, y] = [rule(a), rule(b)];
      return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1);
    });
  // A filter can hide a picked row. Actions only touch rows you can see.
  const chosen = rows.filter((contact) => picked.includes(contact.id)).map(({ id }) => id);
  const shown = (key: Key) => !hidden.includes(key);

  const download = () => {
    const cell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const lines = rows.map((contact) =>
      [contact.name, contact.company, contact.email, contact.city, contact.stage, contact.value]
        .map(cell)
        .join(","),
    );
    const file = new Blob([["Name,Company,Email,City,Stage,Value", ...lines].join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(file);
    Object.assign(document.createElement("a"), { href: url, download: "contacts.csv" }).click();
    URL.revokeObjectURL(url);
    toast.success(`${rows.length} contacts saved as contacts.csv`);
  };

  return (
    <AppFrame name="CRM">
      <ScreenHeader title="Contacts" description={`${rows.length} of ${contacts.length} shown`}>
        <Button variant="outline" onClick={download}>
          <Download aria-hidden />
          Export
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Columns3 aria-hidden />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {columns.slice(1).map(({ key, label }) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={shown(key)}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(on) =>
                  setHidden(on ? hidden.filter((item) => item !== key) : [...hidden, key])
                }
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </ScreenHeader>

      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2.5 @3xl/app:px-5">
        <Segmented label="Saved views" value={view} options={Object.keys(views)} onChange={setView}>
          {(name) => (
            <>
              {name}
              <span className="text-muted-foreground tabular-nums">
                {contacts.filter(views[name] ?? (() => true)).length}
              </span>
            </>
          )}
        </Segmented>
        <div className="relative ml-auto @max-3xl/app:w-full">
          <Search
            aria-hidden
            className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-2.5 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search contacts"
            placeholder="Name, company, city"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="@3xl/app:w-56 pl-8"
          />
        </div>
      </div>

      {/* shadcn's Table brings its own scroll box, so the height goes on that. */}
      <div className="min-h-0 flex-1 overscroll-x-contain [&>[data-slot=table-container]]:h-full [&>[data-slot=table-container]]:overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-background shadow-[0_1px_0_var(--border)]">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10 pl-5">
                <Checkbox
                  aria-label="Select every row"
                  checked={
                    chosen.length === rows.length && rows.length > 0
                      ? true
                      : chosen.length
                        ? "indeterminate"
                        : false
                  }
                  onCheckedChange={(on) => setPicked(on ? rows.map(({ id }) => id) : [])}
                />
              </TableHead>
              {columns
                .filter(({ key }) => shown(key))
                .map(({ key, label }) => {
                  const on = sort.key === key;
                  const Arrow = on ? (sort.down ? ArrowDown : ArrowUp) : ArrowUpDown;
                  return (
                    <TableHead
                      key={key}
                      aria-sort={on ? (sort.down ? "descending" : "ascending") : undefined}
                      className={cn(key === "value" && "text-right")}
                    >
                      <button
                        type="button"
                        onClick={() => setSort({ key, down: on ? !sort.down : key === "value" })}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md hover:text-foreground"
                      >
                        {label}
                        <Arrow
                          aria-hidden
                          className={cn("size-3.5", !on && "text-muted-foreground/60")}
                        />
                      </button>
                    </TableHead>
                  );
                })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((contact) => {
              const on = chosen.includes(contact.id);
              return (
                <TableRow key={contact.id} data-state={on ? "selected" : undefined}>
                  <TableCell className="pl-5">
                    <Checkbox
                      aria-label={`Select ${contact.name}`}
                      checked={on}
                      onCheckedChange={(next) =>
                        setPicked(
                          next ? [...picked, contact.id] : picked.filter((id) => id !== contact.id),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => {
                        show(contact.id);
                        go("record");
                      }}
                      className="group flex cursor-pointer items-center gap-2.5 text-left"
                    >
                      <Person name={contact.name} />
                      <span>
                        <span className="block font-medium group-hover:underline">
                          {contact.name}
                        </span>
                        <span className="block text-muted-foreground text-xs">
                          {contact.company}
                        </span>
                      </span>
                    </button>
                  </TableCell>
                  {shown("stage") && (
                    <TableCell>
                      <StageTag stage={contact.stage} />
                    </TableCell>
                  )}
                  {shown("value") && (
                    <TableCell className="text-right font-medium tabular-nums">
                      {money(contact.value)}
                    </TableCell>
                  )}
                  {shown("channel") && (
                    <TableCell>
                      <ChannelTag channel={contact.channel} />
                    </TableCell>
                  )}
                  {shown("owner") && <TableCell>{contact.owner}</TableCell>}
                  {shown("city") && <TableCell>{contact.city}</TableCell>}
                  {shown("added") && (
                    <TableCell className="text-muted-foreground">
                      {dayLabel(contact.added, today)}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {rows.length === 0 && (
          <div className="-mt-40 text-center">
            <p className="font-semibold">Nobody matches</p>
            <Button
              variant="link"
              onClick={() => {
                setQuery("");
                setView("Everyone");
              }}
            >
              Show everyone
            </Button>
          </div>
        )}
      </div>

      {chosen.length > 0 && (
        <div
          role="toolbar"
          aria-label="Actions for selected contacts"
          className="slide-in-from-bottom-4 fade-in-0 absolute inset-x-4 bottom-4 mx-auto flex w-fit max-w-[calc(100%-2rem)] animate-in flex-wrap items-center gap-1 rounded-xl bg-rail p-1.5 text-on-rail shadow-2xl"
        >
          <span className="px-3 font-semibold tabular-nums">{chosen.length} selected</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hover:bg-on-rail/15 hover:text-on-rail">
                Change stage
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top">
              {stages.map((stage) => (
                <DropdownMenuItem
                  key={stage}
                  onSelect={() => {
                    move(chosen, { stage });
                    toast.success(`${chosen.length} moved to ${stage}`);
                    setPicked([]);
                  }}
                >
                  <Dot className={stageMeta[stage].dot} />
                  {stage}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="hover:bg-on-rail/15 hover:text-on-rail">
                <Trash2 aria-hidden />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Delete {chosen.length} {chosen.length === 1 ? "contact" : "contacts"}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Their messages, notes and workflow runs go too. Reset sample data brings them
                  back.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep them</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    remove(chosen);
                    setPicked([]);
                    toast.success("Deleted");
                  }}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Clear selection"
            className="hover:bg-on-rail/15 hover:text-on-rail"
            onClick={() => setPicked([])}
          >
            <X aria-hidden />
          </Button>
        </div>
      )}
    </AppFrame>
  );
}
