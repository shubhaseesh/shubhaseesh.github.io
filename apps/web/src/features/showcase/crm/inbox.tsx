"use client";

import { ArrowLeft, Check, CheckCheck, Clock, Search, SendHorizontal, Smile } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Textarea } from "@/components/shadcn/textarea";
import { cn } from "@/lib/cn";
import {
  type Channel,
  type Contact,
  channels,
  dayLabel,
  fill,
  firstName,
  type Message,
  money,
  smsParts,
  timeLabel,
} from "../../platform/model";
import { ChannelIcon } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { AppFrame, Person, ScreenHeader, StageTag } from "../kit";
import { useStrip } from "../strip";

const emoji = ["👋", "🙂", "🎉", "👍", "🙏", "📞", "✅", "🌸"];

export default function InboxScreen() {
  const contacts = usePlatform((state) => state.contacts);
  const messages = usePlatform((state) => state.messages);
  const current = usePlatform((state) => state.conversation);
  const open = usePlatform((state) => state.showConversation);
  const [query, setQuery] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);

  const threads = contacts
    .flatMap((contact) => {
      const all = messages.filter(
        (message) => message.contactId === contact.id && message.status !== "scheduled",
      );
      const last = all.at(-1);
      const unread = all.filter((message) => message.from === "them" && !message.seen).length;
      return last || contact.id === current ? [{ contact, last, unread }] : [];
    })
    .sort(
      (a, b) =>
        (b.last?.day ?? 999) - (a.last?.day ?? 999) ||
        (b.last?.minute ?? 0) - (a.last?.minute ?? 0),
    );
  const shown = threads.filter(
    ({ contact, unread }) =>
      (!onlyUnread || unread > 0) &&
      `${contact.name} ${contact.company}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const waiting = threads.reduce((sum, thread) => sum + thread.unread, 0);
  // Wide frames show a thread straight away. Narrow ones start on the list.
  const contact =
    contacts.find((item) => item.id === current) ??
    contacts.find((item) => item.id === "c5") ??
    threads[0]?.contact;

  return (
    <AppFrame name="CRM">
      <ScreenHeader
        title="Inbox"
        description={waiting ? `${waiting} unread` : "You have read everything"}
      >
        <Button
          variant="outline"
          aria-pressed={onlyUnread}
          onClick={() => setOnlyUnread(!onlyUnread)}
          className="aria-pressed:border-ring aria-pressed:bg-accent"
        >
          Unread only
        </Button>
      </ScreenHeader>
      <div className="grid min-h-0 flex-1 grid-cols-1 @3xl/app:grid-cols-[18rem_minmax(0,1fr)]">
        <div
          className={cn(
            "flex min-h-0 flex-col @3xl/app:border-r",
            current && "@max-3xl/app:hidden",
          )}
        >
          <div className="relative p-3">
            <Search
              aria-hidden
              className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-5.5 size-4 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search conversations"
              placeholder="Search conversations"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-8"
            />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {shown.map(({ contact: person, last, unread }) => (
              <li key={person.id}>
                <button
                  type="button"
                  aria-current={person.id === contact?.id || undefined}
                  onClick={() => open(person.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-lg p-2.5 text-left hover:bg-accent",
                    person.id === contact?.id && "@3xl/app:bg-accent",
                  )}
                >
                  <span className="relative">
                    <Person name={person.name} size="lg" />
                    <span className="-right-1 -bottom-1 absolute grid size-5 place-items-center rounded-full bg-background">
                      <ChannelIcon channel={last?.channel ?? person.channel} className="size-3.5" />
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate", unread ? "font-bold" : "font-medium")}>
                      {person.name}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      {last
                        ? `${last.from === "us" ? "You: " : ""}${last.text}`
                        : "No messages yet"}
                    </span>
                  </span>
                  {unread > 0 && (
                    <Badge className="min-w-5 px-1.5 tabular-nums">
                      {unread}
                      <span className="sr-only"> unread</span>
                    </Badge>
                  )}
                </button>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-3 py-10 text-center text-muted-foreground">
                {onlyUnread ? "Nothing unread. Nice work." : "No conversation matches."}
              </li>
            )}
          </ul>
        </div>
        {contact && <Thread key={contact.id} contact={contact} hiddenWhenNarrow={!current} />}
      </div>
    </AppFrame>
  );
}

function Thread({ contact, hiddenWhenNarrow }: { contact: Contact; hiddenWhenNarrow: boolean }) {
  const all = usePlatform((state) => state.messages);
  const today = usePlatform((state) => state.today);
  const typing = usePlatform((state) => state.typing === contact.id);
  const open = usePlatform((state) => state.showConversation);
  const show = usePlatform((state) => state.showContact);
  const { go } = useStrip();
  const end = useRef<HTMLDivElement>(null);
  const messages = all.filter((message) => message.contactId === contact.id);

  // Scroll only this box. scrollIntoView would drag the whole page along.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run when a message or the typing dots appear
  useEffect(() => {
    end.current?.scrollTo({ top: end.current.scrollHeight });
  }, [messages.length, typing]);

  return (
    <div className={cn("flex min-h-0 min-w-0 flex-col", hiddenWhenNarrow && "@max-3xl/app:hidden")}>
      <div className="flex items-center gap-3 border-b px-4 py-2.5">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back to conversations"
          className="@3xl/app:hidden"
          onClick={() => open(null)}
        >
          <ArrowLeft aria-hidden />
        </Button>
        <Person name={contact.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{contact.name}</p>
          <p className="truncate text-muted-foreground text-xs">
            {contact.company}, {money(contact.value)}
          </p>
        </div>
        <StageTag stage={contact.stage} />
        <Button
          variant="outline"
          size="sm"
          className="@max-3xl/app:hidden"
          onClick={() => {
            show(contact.id);
            go("record");
          }}
        >
          Open record
        </Button>
      </div>

      <div
        ref={end}
        role="log"
        aria-label={`Messages with ${contact.name}`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must be reachable by keyboard
        tabIndex={0}
        className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-subtle/60 p-4"
      >
        {messages.map((message, index) => (
          <div key={message.id} className="space-y-2">
            {message.day !== messages[index - 1]?.day && (
              <p className="py-2 text-center text-muted-foreground text-xs">
                {dayLabel(message.day, today)}
              </p>
            )}
            <Bubble message={message} />
          </div>
        ))}
        {messages.length === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            Say hello to {firstName(contact.name)}.
          </p>
        )}
        {typing && (
          <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md border bg-card px-4 py-3.5">
            <span className="sr-only">{contact.name} is typing</span>
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="size-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        )}
      </div>
      <Composer contact={contact} />
    </div>
  );
}

function Bubble({ message }: { message: Message }) {
  const ours = message.from === "us";
  const planned = message.status === "scheduled";
  const Status = planned ? Clock : message.status === "sent" ? Check : CheckCheck;
  return (
    <div className={cn("max-w-[78%]", ours && "ml-auto")}>
      <div
        className={cn(
          "whitespace-pre-line rounded-2xl px-3.5 py-2",
          ours
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border bg-card",
          planned && "border border-input border-dashed bg-transparent text-foreground",
        )}
      >
        {message.text}
      </div>
      <p
        className={cn(
          "mt-1 flex items-center gap-1.5 text-muted-foreground text-xs",
          ours && "justify-end",
        )}
      >
        <ChannelIcon channel={message.channel} className="size-3" />
        {timeLabel(message.minute)}
        {message.via && <span>from {message.via}</span>}
        {ours && (
          <>
            <Status
              aria-hidden
              className={cn("size-3.5", message.status === "read" && "text-email")}
            />
            <span className="sr-only">{message.status}</span>
          </>
        )}
      </p>
    </div>
  );
}

function Composer({ contact }: { contact: Contact }) {
  const send = usePlatform((state) => state.send);
  const templates = usePlatform((state) => state.templates);
  const [channel, setChannel] = useState<Channel>(contact.channel);
  const [text, setText] = useState("");
  const sms = smsParts(text);

  const submit = () => {
    if (!text.trim()) return;
    send(contact.id, channel, text);
    setText("");
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      className="border-t p-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="mb-2 flex gap-1.5 overflow-x-auto p-0.5">
        {templates.slice(0, 4).map((template) => (
          <Button
            key={template.id}
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => setText(fill(template.body, contact))}
            type="button"
          >
            {template.name}
          </Button>
        ))}
      </div>
      <div className="rounded-xl border bg-background focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
        <Textarea
          aria-label={`Message to ${contact.name}`}
          placeholder={`Write to ${firstName(contact.name)}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          className="max-h-32 min-h-14 resize-none border-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <div className="flex items-center gap-1 p-2 pt-0">
          <Select value={channel} onValueChange={(value) => setChannel(value as Channel)}>
            <SelectTrigger size="sm" aria-label="Send on" className="border-0 shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {channels.map((item) => (
                <SelectItem key={item} value={item}>
                  <ChannelIcon channel={item} />
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Add an emoji">
                <Smile aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent side="top" align="start" className="grid w-auto grid-cols-4 gap-1 p-2">
              {emoji.map((item) => (
                <Button
                  key={item}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-lg"
                  onClick={() => setText(text + item)}
                >
                  {item}
                </Button>
              ))}
            </PopoverContent>
          </Popover>
          {channel === "SMS" && text && (
            <span className="text-muted-foreground text-xs tabular-nums">
              {sms.length} characters, {sms.parts} {sms.parts === 1 ? "part" : "parts"}
            </span>
          )}
          <Button type="submit" size="sm" className="ml-auto" disabled={!text.trim()}>
            Send
            <SendHorizontal aria-hidden />
          </Button>
        </div>
      </div>
    </form>
  );
}
