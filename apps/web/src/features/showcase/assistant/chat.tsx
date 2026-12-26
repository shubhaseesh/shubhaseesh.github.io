"use client";

import {
  ArrowUp,
  Check,
  Copy,
  Database,
  PanelLeft,
  RefreshCw,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/shadcn/button";
import { Textarea } from "@/components/shadcn/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn/tooltip";
import { cn } from "@/lib/cn";
import { ChannelIcon } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { Petal } from "../kit";
import { useStrip } from "../strip";
import { answer, type ModelId, modelOf, type Reply, speak } from "./engine";
import { ModelPicker, PeopleList, Rich, SplitBars, Thinking, ToolLine } from "./parts";

type Turn = {
  id: string;
  prompt: string;
  model: ModelId;
  reply: Reply;
  /** The part of the answer written so far. */
  shown: string;
  status: "waiting" | "writing" | "done" | "stopped";
  vote?: "up" | "down";
};
type Conversation = { id: string; title: string; turns: Turn[] };

const starters = [
  "Which deals need attention?",
  "Summarise the pipeline",
  "Draft a follow-up to Karthik Gowda",
  "Move Asha Rao to Contacted",
];

const newId = () => Math.random().toString(36).slice(2);

const past = (title: string, prompt: string, model: ModelId): Conversation => {
  const reply = answer(prompt, usePlatform.getInitialState(), model);
  return {
    id: title,
    title,
    turns: [{ id: newId(), prompt, model, reply, shown: reply.text, status: "done" }],
  };
};

export default function Chat() {
  const { screens, current: here, go } = useStrip();
  const [chats, setChats] = useState<Conversation[]>(() => [
    { id: "new", title: "New chat", turns: [] },
    past("Pipeline summary", "Summarise the pipeline", "deep"),
    past("Best channel for replies", "Which channel gets the most replies?", "core"),
    past("About Meera Nair", "Tell me about Meera Nair", "quick"),
  ]);
  const [openId, setOpenId] = useState("new");
  const [model, setModel] = useState<ModelId>("core");
  const [records, setRecords] = useState(true);
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const chat = chats.find((item) => item.id === openId) ?? chats[0];
  const last = chat?.turns.at(-1);
  const busy = last?.status === "waiting" || last?.status === "writing";

  useEffect(() => () => stop.current?.(), []);

  // Follow the answer while it is written, unless the reader has scrolled up.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs each time the last turn grows
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const away = element.scrollHeight - element.scrollTop - element.clientHeight;
    if (away < 320 || last?.status === "waiting") element.scrollTop = element.scrollHeight;
  }, [last?.shown, last?.status, last?.id]);

  const patch = (chatId: string, turnId: string, change: Partial<Turn>) =>
    setChats((all) =>
      all.map((item) =>
        item.id === chatId
          ? {
              ...item,
              turns: item.turns.map((turn) => (turn.id === turnId ? { ...turn, ...change } : turn)),
            }
          : item,
      ),
    );

  const ask = (prompt: string, replace?: string) => {
    if (!prompt.trim() || !chat || busy) return;
    const reply = answer(prompt, usePlatform.getState(), model, records);
    const turn: Turn = {
      id: newId(),
      prompt: prompt.trim(),
      model,
      reply,
      shown: "",
      status: "waiting",
    };
    const chatId = chat.id;
    setChats((all) =>
      all.map((item) =>
        item.id === chatId
          ? {
              ...item,
              title: item.turns.length ? item.title : turn.prompt,
              turns: [...item.turns.filter(({ id }) => id !== replace), turn],
            }
          : item,
      ),
    );
    setText("");
    stop.current = speak(
      reply.text,
      modelOf(model),
      (shown) => patch(chatId, turn.id, { shown, status: "writing" }),
      () => patch(chatId, turn.id, { status: "done" }),
    );
  };

  const halt = () => {
    stop.current?.();
    if (chat && last) patch(chat.id, last.id, { status: "stopped" });
  };

  const start = () => {
    if (busy) halt();
    const empty = chats.find((item) => item.turns.length === 0);
    if (empty) return setOpenId(empty.id);
    const id = newId();
    setChats([{ id, title: "New chat", turns: [] }, ...chats]);
    setOpenId(id);
  };

  const remove = (id: string) => {
    if (id === openId && busy) halt();
    const rest = chats.filter((item) => item.id !== id);
    const next = rest.length ? rest : [{ id: newId(), title: "New chat", turns: [] }];
    setChats(next);
    if (id === openId) setOpenId(next[0]?.id ?? "");
  };

  return (
    <div className="flex h-full">
      <aside
        className={cn(
          "flex w-60 shrink-0 flex-col border-r bg-subtle p-3",
          "@max-3xl/app:absolute @max-3xl/app:inset-y-0 @max-3xl/app:left-0 @max-3xl/app:z-20 @max-3xl/app:shadow-xl",
          !menu && "@max-3xl/app:hidden",
        )}
      >
        <div className="mb-3 flex items-center gap-2.5 px-1">
          <Petal />
          <span className="font-semibold">Petal Assistant</span>
        </div>
        <Button variant="outline" className="justify-start" onClick={start}>
          <SquarePen aria-hidden />
          New chat
        </Button>
        <ul className="mt-3 min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {chats.map((item) => (
            <li key={item.id} className="group relative">
              <button
                type="button"
                aria-current={item.id === chat?.id || undefined}
                onClick={() => {
                  if (busy) halt();
                  setOpenId(item.id);
                  setMenu(false);
                }}
                className="h-9 w-full cursor-pointer truncate rounded-md pr-9 pl-2.5 text-left hover:bg-accent aria-[current]:bg-background aria-[current]:font-medium aria-[current]:shadow-xs aria-[current]:ring-1 aria-[current]:ring-border"
              >
                {item.title}
              </button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${item.title}`}
                className="absolute top-1.5 right-1.5 text-muted-foreground opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
                onClick={() => remove(item.id)}
              >
                <Trash2 aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-0.5 border-t pt-3">
          {screens
            .filter((item) => item.id !== here)
            .map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                className="w-full justify-start"
                onClick={() => go(item.id)}
              >
                <item.icon aria-hidden />
                {item.title}
              </Button>
            ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b px-4 py-2.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Conversations"
            aria-expanded={menu}
            className="@3xl/app:hidden"
            onClick={() => setMenu(!menu)}
          >
            <PanelLeft aria-hidden />
          </Button>
          <h3 className="min-w-0 flex-1 truncate font-semibold">{chat?.title}</h3>
          <span className="text-muted-foreground @max-2xl/app:hidden">Scripted sample answers</span>
        </header>

        <div ref={box} className="min-h-0 flex-1 overflow-y-auto">
          {chat?.turns.length ? (
            <div className="mx-auto max-w-3xl space-y-7 px-4 py-6">
              {chat.turns.map((turn) => (
                <TurnView
                  key={turn.id}
                  turn={turn}
                  isLast={turn.id === last?.id}
                  onAsk={ask}
                  onAgain={() => ask(turn.prompt, turn.id)}
                  onVote={(vote) => {
                    patch(chat.id, turn.id, { vote: turn.vote === vote ? undefined : vote });
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-4 py-8">
              <Petal className="size-12" />
              <h4 className="mt-4 font-semibold text-2xl">What do you want to know?</h4>
              <p className="mt-1 text-muted-foreground">
                I can read the same records you see in the CRM, and change them if you confirm.
              </p>
              <ul className="mt-6 divide-y border-y">
                {starters.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => ask(item)}
                      className="group flex w-full cursor-pointer items-center py-3 text-left font-medium"
                    >
                      <span className="flex-1 group-hover:underline">{item}</span>
                      <ArrowUp
                        aria-hidden
                        className="size-4 rotate-45 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <form
          className="mx-auto w-full max-w-3xl px-4 pb-4"
          onSubmit={(event) => {
            event.preventDefault();
            ask(text);
          }}
        >
          <div className="rounded-2xl border bg-card shadow-sm transition-shadow focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25">
            <Textarea
              aria-label="Message the assistant"
              placeholder="Ask about a deal, a person or a channel"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  ask(text);
                }
              }}
              className="max-h-36 min-h-14 resize-none border-0 bg-transparent px-4 pt-3.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <div className="flex items-center gap-2 p-2.5">
              <ModelPicker value={model} onChange={setModel} className="h-8 rounded-full" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={records}
                onClick={() => setRecords(!records)}
                className="rounded-full aria-pressed:border-chart-1/60 aria-pressed:bg-chart-1/12"
              >
                <Database aria-hidden />
                <span className="@max-md/app:sr-only">CRM records</span>
                {records && <Check aria-hidden />}
              </Button>
              {busy ? (
                <Button
                  type="button"
                  size="icon"
                  aria-label="Stop"
                  className="ml-auto rounded-full"
                  onClick={halt}
                >
                  <Square aria-hidden className="fill-current" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Send"
                  className="ml-auto rounded-full"
                  disabled={!text.trim()}
                >
                  <ArrowUp aria-hidden />
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function TurnView({
  turn,
  isLast,
  onAsk,
  onAgain,
  onVote,
}: {
  turn: Turn;
  isLast: boolean;
  onAsk: (prompt: string) => void;
  onAgain: () => void;
  onVote: (vote: "up" | "down") => void;
}) {
  const { reply, status } = turn;
  const over = status === "done" || status === "stopped";
  return (
    <article className="space-y-4">
      <p className="ml-auto w-fit max-w-[80%] whitespace-pre-line rounded-2xl rounded-br-md bg-secondary px-4 py-2.5">
        {turn.prompt}
      </p>
      <div className="space-y-3">
        <p className="flex items-center gap-2 font-semibold">
          <Petal className="size-6" />
          {modelOf(turn.model).name}
        </p>
        {status === "waiting" ? (
          <p
            role="status"
            className="animate-pulse text-muted-foreground motion-reduce:animate-none"
          >
            {reply.tool ? "Looking at your records" : "Writing"}
          </p>
        ) : (
          <>
            {reply.tool && <ToolLine tool={reply.tool} />}
            {reply.thinking && <Thinking text={reply.thinking} />}
            <p className="max-w-[68ch] text-base leading-relaxed">
              <Rich text={turn.shown} />
              {status === "writing" && (
                <span
                  aria-hidden
                  className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-chart-2"
                />
              )}
              {status === "stopped" && <span className="text-muted-foreground"> (stopped)</span>}
            </p>
          </>
        )}
        {status === "done" && (
          <div className="fade-in-0 slide-in-from-bottom-1 animate-in space-y-3 duration-300">
            {reply.people && <PeopleList people={reply.people} />}
            {reply.split && <SplitBars split={reply.split} />}
            {reply.draft && <DraftCard draft={reply.draft} />}
            {reply.move && <MoveCard move={reply.move} />}
          </div>
        )}
        {over && (
          <div className="-ml-2 flex items-center">
            <Action
              label="Copy"
              onClick={() => {
                navigator.clipboard.writeText(turn.shown.replaceAll("*", ""));
                toast.success("Answer copied");
              }}
            >
              <Copy aria-hidden />
            </Action>
            {isLast && (
              <Action label="Ask again with the chosen model" onClick={onAgain}>
                <RefreshCw aria-hidden />
              </Action>
            )}
            <Action label="Good answer" pressed={turn.vote === "up"} onClick={() => onVote("up")}>
              <ThumbsUp aria-hidden />
            </Action>
            <Action
              label="Bad answer"
              pressed={turn.vote === "down"}
              onClick={() => onVote("down")}
            >
              <ThumbsDown aria-hidden />
            </Action>
          </div>
        )}
        {isLast && status === "done" && reply.next && (
          <div className="flex flex-wrap gap-2">
            {reply.next.map((item) => (
              <Button
                key={item}
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => onAsk(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function Action({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={pressed}
          onClick={onClick}
          className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function DraftCard({ draft }: { draft: NonNullable<Reply["draft"]> }) {
  const contact = usePlatform((state) =>
    state.contacts.find((item) => item.id === draft.contactId),
  );
  const send = usePlatform((state) => state.send);
  const [text, setText] = useState(draft.text);
  const [sent, setSent] = useState(false);
  if (!contact) return null;
  return (
    <div className="rounded-xl border bg-card">
      <p className="flex items-center gap-2 border-b px-4 py-2.5">
        <ChannelIcon channel={draft.channel} />
        To {contact.name} on {draft.channel}
      </p>
      <Textarea
        aria-label="Draft"
        value={text}
        readOnly={sent}
        onChange={(event) => setText(event.target.value)}
        className="min-h-20 resize-none border-0 bg-transparent px-4 shadow-none focus-visible:ring-0 dark:bg-transparent"
      />
      <div className="flex items-center justify-end gap-3 p-2.5">
        {sent && <span className="text-muted-foreground">It is in the CRM inbox now.</span>}
        <Button
          size="sm"
          disabled={sent || !text.trim()}
          onClick={() => {
            send(contact.id, draft.channel, text);
            setSent(true);
          }}
        >
          {sent ? "Sent" : "Send"}
        </Button>
      </div>
    </div>
  );
}

function MoveCard({ move }: { move: NonNullable<Reply["move"]> }) {
  const contact = usePlatform((state) => state.contacts.find((item) => item.id === move.contactId));
  const update = usePlatform((state) => state.updateContact);
  const [choice, setChoice] = useState<"moved" | "left" | null>(null);
  if (!contact) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card px-4 py-3">
      <p className="min-w-40 flex-1 font-medium">
        {choice === "moved"
          ? `${contact.company} is now in ${move.stage}.`
          : choice === "left"
            ? "Nothing was changed."
            : `Move ${contact.company} to ${move.stage}?`}
      </p>
      {!choice && (
        <>
          <Button variant="ghost" size="sm" onClick={() => setChoice("left")}>
            Leave it
          </Button>
          <Button
            size="sm"
            onClick={() => {
              update(contact.id, { stage: move.stage });
              setChoice("moved");
            }}
          >
            Move deal
          </Button>
        </>
      )}
    </div>
  );
}
