"use client";

import { Check, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { cn } from "@/lib/cn";
import { usePlatform } from "../../platform/store";
import { AppFrame, ScreenHeader } from "../kit";
import { answer, type ModelId, modelOf, priceOf, type Reply, speak } from "./engine";
import { ModelPicker, PeopleList, Rich, SplitBars, Thinking, ToolLine } from "./parts";

type Lane = {
  model: ModelId;
  reply?: Reply;
  shown: string;
  first?: number;
  total?: number;
  busy: boolean;
};

const questions = [
  "Which deals need attention?",
  "Summarise the pipeline",
  "Tell me about Karthik Gowda",
];

export default function Compare() {
  const [prompt, setPrompt] = useState(questions[0] ?? "");
  const [lanes, setLanes] = useState<Lane[]>(
    (["quick", "core", "deep"] as const).map((model) => ({ model, shown: "", busy: false })),
  );
  const [kept, setKept] = useState<number | null>(null);
  const stops = useRef<(() => void)[]>([]);
  const busy = lanes.some((lane) => lane.busy);

  const halt = () => {
    for (const stop of stops.current) stop();
    setLanes((all) => all.map((lane) => ({ ...lane, busy: false })));
  };
  useEffect(
    () => () => {
      for (const stop of stops.current) stop();
    },
    [],
  );

  const change = (index: number, patch: Partial<Lane>) =>
    setLanes((all) => all.map((lane, at) => (at === index ? { ...lane, ...patch } : lane)));

  const run = (question = prompt) => {
    if (!question.trim()) return;
    halt();
    setPrompt(question);
    setKept(null);
    const began = performance.now();
    const since = () => (performance.now() - began) / 1000;
    const replies = lanes.map((lane) => answer(question, usePlatform.getState(), lane.model));
    setLanes(
      lanes.map(({ model }, index) => ({ model, reply: replies[index], shown: "", busy: true })),
    );
    stops.current = lanes.map((lane, index) =>
      speak(
        replies[index]?.text ?? "",
        modelOf(lane.model),
        (shown, isFirst) => change(index, isFirst ? { shown, first: since() } : { shown }),
        () => change(index, { busy: false, total: since() }),
      ),
    );
  };

  const fastest = Math.min(...lanes.map((lane) => lane.total ?? Number.POSITIVE_INFINITY));

  return (
    <AppFrame name="AI chat">
      <ScreenHeader
        title="Compare models"
        description="One question, three answers, side by side"
      />
      <form
        className="space-y-2.5 border-b p-4"
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
      >
        <div className="flex gap-2">
          <Input
            aria-label="Question for every model"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          {busy ? (
            <Button type="button" variant="outline" onClick={halt}>
              <Square aria-hidden />
              Stop
            </Button>
          ) : (
            <Button type="submit" disabled={!prompt.trim()}>
              <Play aria-hidden />
              Run
            </Button>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto p-0.5">
          {questions.map((item) => (
            <Button
              key={item}
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => run(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </form>
      <div className="grid min-h-0 flex-1 auto-cols-[minmax(17rem,1fr)] grid-flow-col divide-x overflow-x-auto overscroll-x-contain">
        {lanes.map((lane, index) => {
          const model = modelOf(lane.model);
          const done = Boolean(lane.reply) && !lane.busy && lane.total !== undefined;
          return (
            <section
              // biome-ignore lint/suspicious/noArrayIndexKey: three fixed lanes
              key={index}
              aria-label={`Answer ${index + 1}`}
              className={cn(
                "flex min-h-0 flex-col transition-opacity",
                kept === index && "bg-stage-won/8",
                kept !== null && kept !== index && "opacity-60",
              )}
            >
              <div className="p-3 pb-0">
                <ModelPicker
                  label={`Model ${index + 1}`}
                  value={lane.model}
                  className="w-full"
                  onChange={(next) => {
                    stops.current[index]?.();
                    change(index, {
                      model: next,
                      reply: undefined,
                      shown: "",
                      busy: false,
                      first: undefined,
                      total: undefined,
                    });
                    setKept(null);
                  }}
                />
              </div>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
                {!lane.reply && (
                  <p className="text-muted-foreground">
                    {model.about}. Press Run to see its answer.
                  </p>
                )}
                {lane.reply && !lane.shown && (
                  <p className="animate-pulse text-muted-foreground motion-reduce:animate-none">
                    {model.id === "deep" ? "Thinking" : "Starting"}
                  </p>
                )}
                {lane.reply && lane.shown && (
                  <>
                    {lane.reply.tool && <ToolLine tool={lane.reply.tool} />}
                    {lane.reply.thinking && <Thinking text={lane.reply.thinking} />}
                    <p className="leading-relaxed">
                      <Rich text={lane.shown} />
                    </p>
                    {done && lane.reply.split && <SplitBars split={lane.reply.split} />}
                    {done && lane.reply.people && <PeopleList people={lane.reply.people} />}
                  </>
                )}
              </div>
              <footer className="border-t p-3">
                <dl className="mb-3 grid grid-cols-3 gap-2 tabular-nums">
                  <Stat label="First word" value={lane.first && `${lane.first.toFixed(1)}s`} />
                  <Stat
                    label={done && lane.total === fastest ? "Fastest" : "Finished"}
                    value={done && lane.total && `${lane.total.toFixed(1)}s`}
                  />
                  <Stat
                    label="Price"
                    value={done && `₹${(priceOf(lane.reply?.text ?? "", model) / 100).toFixed(3)}`}
                  />
                </dl>
                <Button
                  variant={kept === index ? "default" : "outline"}
                  size="sm"
                  className="w-full"
                  aria-pressed={kept === index}
                  disabled={!done}
                  onClick={() => setKept(kept === index ? null : index)}
                >
                  {kept === index && <Check aria-hidden />}
                  {kept === index ? "Best answer" : "Pick as best"}
                </Button>
              </footer>
            </section>
          );
        })}
      </div>
    </AppFrame>
  );
}

function Stat({ label, value }: { label: string; value?: string | number | false }) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-semibold">{value || "–"}</dd>
    </div>
  );
}
