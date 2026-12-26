"use client";

import {
  Background,
  BaseEdge,
  type Edge,
  EdgeLabelRenderer,
  type EdgeProps,
  getSmoothStepPath,
  Handle,
  type Node,
  type NodeProps,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import {
  ArrowDown,
  ArrowUp,
  CircleCheck,
  CircleStop,
  Clock,
  Maximize,
  MessageSquareText,
  Play,
  Plus,
  Split,
  Trash2,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { Slider } from "@/components/shadcn/slider";
import { Switch } from "@/components/shadcn/switch";
import { cn } from "@/lib/cn";
import {
  type Channel,
  channels,
  fill,
  money,
  passes,
  type Rule,
  ruleLabel,
  type Stage,
  type Step,
  stages,
  type Tag,
  type Template,
  tags,
  type Workflow,
} from "../../platform/model";
import { ChannelIcon, stageMeta } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { AppFrame, Dot, ScreenHeader } from "../kit";
import { useOpenWorkflow } from "./open";

type Mark = "idle" | "active" | "done" | "stopped";
type StepNodeType = Node<
  { title: string; detail: string; kind: Step["kind"] | "trigger"; mark: Mark },
  "step"
>;
type EndNodeType = Node<{ label: string; mark: Mark }, "end">;
type PlusEdgeType = Edge<{ index?: number; label?: string; workflowId: string }, "plus">;

const kinds = {
  trigger: { icon: Zap, tint: "bg-field text-on-field" },
  message: { icon: MessageSquareText, tint: "bg-stage-new/25" },
  wait: { icon: Clock, tint: "bg-stage-contacted/30" },
  check: { icon: Split, tint: "bg-stage-qualified/25" },
};

const kindNames = { message: "Send a message", wait: "Wait", check: "Check something" };

const hidden = "!size-1 !min-h-0 !min-w-0 !border-0 !bg-transparent";

function StepNode({ data, selected }: NodeProps<StepNodeType>) {
  const { icon: Icon, tint } = kinds[data.kind];
  return (
    <div
      className={cn(
        "flex w-[288px] cursor-pointer items-center gap-3 rounded-xl border bg-card p-3 text-left text-card-foreground text-sm shadow-sm transition-[box-shadow,border-color]",
        selected && "border-ring ring-[3px] ring-ring/30",
        data.mark === "active" && "border-chart-1 ring-[3px] ring-chart-1/40",
        data.mark === "done" && "border-stage-won",
        data.mark === "stopped" && "border-destructive",
      )}
    >
      <Handle type="target" position={Position.Top} className={hidden} />
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", tint)}>
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{data.title}</span>
        <span className="block truncate text-muted-foreground">{data.detail}</span>
      </span>
      {data.mark === "done" && <CircleCheck aria-label="Done" className="size-4 text-stage-won" />}
      {data.mark === "stopped" && (
        <CircleStop aria-label="Stopped here" className="size-4 text-destructive" />
      )}
      <Handle type="source" position={Position.Bottom} className={hidden} />
      <Handle type="source" id="no" position={Position.Right} className={hidden} />
    </div>
  );
}

function EndNode({ data }: NodeProps<EndNodeType>) {
  return (
    <div
      className={cn(
        "w-[112px] rounded-full border border-input border-dashed bg-background py-1.5 text-center text-muted-foreground text-sm",
        data.mark !== "idle" && "border-solid font-semibold text-foreground",
        data.mark === "done" && "border-stage-won",
        data.mark === "stopped" && "border-destructive",
      )}
    >
      <Handle type="target" position={Position.Top} className={hidden} />
      <Handle type="target" id="side" position={Position.Left} className={hidden} />
      {data.label}
    </div>
  );
}

function PlusEdge({ data, markerEnd, id, ...edge }: EdgeProps<PlusEdgeType>) {
  const [path, x, y] = getSmoothStepPath({ ...edge, borderRadius: 12 });
  const addStep = usePlatform((state) => state.addStep);
  const index = data?.index;
  return (
    <>
      <BaseEdge
        interactionWidth={0}
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={{ stroke: "var(--input)" }}
      />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan absolute"
          style={{
            transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
            pointerEvents: "all",
            // The canvas lifts the lines of a selected step to 1000; the button stays above them.
            zIndex: 1001,
          }}
        >
          {index === undefined ? (
            <span className="rounded bg-background px-1.5 text-muted-foreground text-xs">
              {data?.label}
            </span>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon-xs"
                  variant="outline"
                  aria-label={`Add a step at position ${index + 1}`}
                  className="rounded-full hover:border-ring hover:bg-primary hover:text-primary-foreground dark:bg-background dark:hover:bg-primary"
                >
                  <Plus aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center">
                {(["message", "wait", "check"] as const).map((kind) => {
                  const Icon = kinds[kind].icon;
                  return (
                    <DropdownMenuItem
                      key={kind}
                      onSelect={() => addStep(data?.workflowId ?? "", kind, index)}
                    >
                      <Icon aria-hidden />
                      {kindNames[kind]}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const nodeTypes = { step: StepNode, end: EndNode };
const edgeTypes = { plus: PlusEdge };

const describe = (step: Step, templates: Template[]) => {
  if (step.kind === "wait") return `${step.days} ${step.days === 1 ? "day" : "days"}`;
  if (step.kind === "check") return ruleLabel(step.rule);
  const name = templates.find((item) => item.id === step.templateId)?.name ?? "Pick a template";
  return `${name}, ${step.channel === "Preferred" ? "on their preferred channel" : `on ${step.channel}`}`;
};

type Trial = { at: number; stopped: boolean; finished: boolean };

/** Lays the steps out top to bottom. Checks get a second way out on the right. */
function draw(workflow: Workflow, templates: Template[], selected: string, trial: Trial | null) {
  const gap = 116;
  const mark = (index: number): Mark => {
    if (!trial) return "idle";
    if (trial.stopped && index === trial.at) return "stopped";
    if (index < trial.at || trial.finished) return index <= trial.at ? "done" : "idle";
    return index === trial.at ? "active" : "idle";
  };
  const nodes: (StepNodeType | EndNodeType)[] = [
    {
      id: "trigger",
      type: "step",
      position: { x: 0, y: 0 },
      selected: selected === "trigger",
      data: {
        kind: "trigger",
        title: "When a deal moves",
        detail: `to ${workflow.trigger}`,
        mark: mark(0),
      },
    },
  ];
  const edges: PlusEdgeType[] = [];
  let previous = "trigger";

  workflow.steps.forEach((step, index) => {
    nodes.push({
      id: step.id,
      type: "step",
      position: { x: 0, y: (index + 1) * gap },
      selected: selected === step.id,
      data: {
        kind: step.kind,
        title: kindNames[step.kind],
        detail: describe(step, templates),
        mark: mark(index + 1),
      },
    });
    edges.push({
      id: `${previous}-${step.id}`,
      source: previous,
      target: step.id,
      type: "plus",
      data: { index, workflowId: workflow.id },
    });
    if (step.kind === "check") {
      nodes.push({
        id: `${step.id}-stop`,
        type: "end",
        position: { x: 370, y: (index + 1) * gap + 16 },
        selectable: false,
        data: { label: "Stop", mark: mark(index + 1) === "stopped" ? "stopped" : "idle" },
      });
      edges.push({
        id: `${step.id}-no`,
        source: step.id,
        sourceHandle: "no",
        target: `${step.id}-stop`,
        targetHandle: "side",
        type: "plus",
        data: { label: "No", workflowId: workflow.id },
      });
    }
    previous = step.id;
  });
  nodes.push({
    id: "end",
    type: "end",
    position: { x: 88, y: (workflow.steps.length + 1) * gap },
    selectable: false,
    data: { label: "Done", mark: trial?.finished && !trial.stopped ? "done" : "idle" },
  });
  edges.push({
    id: `${previous}-end`,
    source: previous,
    target: "end",
    type: "plus",
    data: { index: workflow.steps.length, workflowId: workflow.id },
  });
  return { nodes, edges };
}

export default function Builder() {
  return (
    <ReactFlowProvider>
      <BuilderScreen />
    </ReactFlowProvider>
  );
}

function BuilderScreen() {
  const workflows = usePlatform((state) => state.workflows);
  const templates = usePlatform((state) => state.templates);
  const contacts = usePlatform((state) => state.contacts);
  const update = usePlatform((state) => state.updateWorkflow);
  const add = usePlatform((state) => state.addWorkflow);
  const test = usePlatform((state) => state.testWorkflow);
  const { id, open } = useOpenWorkflow();
  const [selected, setSelected] = useState("trigger");
  const [trial, setTrial] = useState<Trial | null>(null);
  const [person, setPerson] = useState("c10");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const canvas = useRef<HTMLDivElement>(null);
  const flow = useReactFlow();
  const workflow = workflows.find((item) => item.id === id) ?? workflows[0];
  const contact = contacts.find((item) => item.id === person) ?? contacts[0];
  const count = workflow?.steps.length ?? 0;

  useEffect(() => () => clearTimeout(timer.current), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: refit when another workflow opens or a step is added
  useEffect(() => {
    const frame = setTimeout(() => {
      const width = canvas.current?.clientWidth ?? 0;
      // On a narrow frame the whole flow would be too small to read, so start at its top instead.
      if (width < 480) flow.setViewport({ x: (width - 288 * 0.85) / 2, y: 16, zoom: 0.85 });
      else flow.fitView({ duration: 250, padding: 0.12, maxZoom: 1 });
    }, 60);
    return () => clearTimeout(frame);
  }, [workflow?.id, count, flow]);

  if (!workflow) return null;
  const { nodes, edges } = draw(workflow, templates, selected, trial);

  const run = () => {
    if (!contact) return;
    test(workflow.id, contact.id);
    clearTimeout(timer.current);
    const walk = (at: number) => {
      const step = workflow.steps[at - 1];
      if (at > workflow.steps.length) {
        setTrial({ at: at - 1, stopped: false, finished: true });
        return;
      }
      if (step?.kind === "check" && !passes(step.rule, contact)) {
        setTrial({ at, stopped: true, finished: false });
        return;
      }
      setTrial({ at, stopped: false, finished: false });
      timer.current = setTimeout(() => walk(at + 1), 650);
    };
    walk(0);
  };
  const clear = () => {
    clearTimeout(timer.current);
    setTrial(null);
  };

  return (
    <AppFrame name="Workflows">
      <ScreenHeader
        title={workflow.name}
        description={`${count} ${count === 1 ? "step" : "steps"}, starts at ${workflow.trigger}`}
      >
        <Select
          value={workflow.id}
          onValueChange={(next) => {
            clear();
            setSelected("trigger");
            open(next);
          }}
        >
          <SelectTrigger aria-label="Open a workflow" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {workflows.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          aria-label="New workflow"
          onClick={() => {
            clear();
            setSelected("trigger");
            open(add());
          }}
        >
          <Plus aria-hidden />
        </Button>
        <div className="flex items-center gap-2 px-1">
          <Switch
            id="workflow-on"
            checked={workflow.enabled}
            onCheckedChange={(enabled) => update(workflow.id, { enabled })}
          />
          <Label htmlFor="workflow-on">{workflow.enabled ? "On" : "Off"}</Label>
        </div>
      </ScreenHeader>

      <div className="grid min-h-0 flex-1 grid-cols-1 @3xl/app:grid-cols-[minmax(0,1fr)_18rem] @max-3xl/app:grid-rows-[minmax(0,1fr)_auto]">
        <div ref={canvas} className="relative min-h-0 bg-subtle/60">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodeClick={(_, node) => node.type === "step" && setSelected(node.id)}
            nodesDraggable={false}
            nodesConnectable={false}
            zoomOnScroll={false}
            preventScrolling={false}
            zoomOnDoubleClick={false}
            minZoom={0.4}
            maxZoom={1.5}
            className="!bg-transparent"
          >
            <Background gap={20} color="var(--border)" bgColor="transparent" />
            <Panel position="bottom-left" className="!m-3 flex gap-1">
              {(
                [
                  ["Zoom in", ZoomIn, () => flow.zoomIn({ duration: 150 })],
                  ["Zoom out", ZoomOut, () => flow.zoomOut({ duration: 150 })],
                  ["Show it all", Maximize, () => flow.fitView({ duration: 200, padding: 0.12 })],
                ] as const
              ).map(([label, Icon, action]) => (
                <Button
                  key={label}
                  variant="outline"
                  size="icon-sm"
                  aria-label={label}
                  onClick={action}
                  className="dark:bg-background"
                >
                  <Icon aria-hidden />
                </Button>
              ))}
            </Panel>
          </ReactFlow>
        </div>

        <aside
          aria-label="Step settings"
          className="flex min-h-0 flex-col border-l bg-background @max-3xl/app:max-h-64 @max-3xl/app:border-t @max-3xl/app:border-l-0"
        >
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <Inspector
              key={selected}
              workflow={workflow}
              selected={selected}
              onRemoved={() => setSelected("trigger")}
            />
          </div>
          <div className="space-y-2 border-t p-4">
            <Label htmlFor="trial-contact">Test it on</Label>
            <div className="flex gap-2">
              <Select value={contact?.id} onValueChange={setPerson}>
                <SelectTrigger id="trial-contact" className="min-w-0 flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contacts.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={run} disabled={!count}>
                <Play aria-hidden />
                Test
              </Button>
            </div>
            {trial && (
              <p aria-live="polite" className="flex items-center gap-2 text-muted-foreground">
                <span className="flex-1">
                  {trial.stopped
                    ? `Stopped. ${contact?.name} did not pass the check.`
                    : trial.finished
                      ? "Reached the end."
                      : `On step ${trial.at} of ${count}`}
                </span>
                <Button variant="ghost" size="icon-xs" aria-label="Clear the test" onClick={clear}>
                  <X aria-hidden />
                </Button>
              </p>
            )}
          </div>
        </aside>
      </div>
    </AppFrame>
  );
}

function Inspector({
  workflow,
  selected,
  onRemoved,
}: {
  workflow: Workflow;
  selected: string;
  onRemoved: () => void;
}) {
  const templates = usePlatform((state) => state.templates);
  const contacts = usePlatform((state) => state.contacts);
  const update = usePlatform((state) => state.updateWorkflow);
  const change = usePlatform((state) => state.updateStep);
  const remove = usePlatform((state) => state.removeStep);
  const move = usePlatform((state) => state.moveStep);
  const index = workflow.steps.findIndex((item) => item.id === selected);
  const step = workflow.steps[index];

  if (!step) {
    return (
      <div className="space-y-4">
        <h4 className="font-semibold">Start</h4>
        <Setting label="Name" id="workflow-name">
          <Input
            id="workflow-name"
            value={workflow.name}
            onChange={(event) => update(workflow.id, { name: event.target.value })}
          />
        </Setting>
        <Setting label="When a deal moves to" id="workflow-trigger">
          <Choice
            id="workflow-trigger"
            value={workflow.trigger}
            options={stages.map((stage) => ({
              value: stage,
              label: stage,
              icon: <Dot className={stageMeta[stage].dot} />,
            }))}
            onChange={(trigger) => update(workflow.id, { trigger: trigger as Stage })}
          />
        </Setting>
        <p className="text-muted-foreground">
          {contacts.filter((contact) => contact.stage === workflow.trigger).length} deals are in{" "}
          {workflow.trigger} now. They are not affected, only new arrivals are.
        </p>
      </div>
    );
  }

  const save = (next: Step) => change(workflow.id, next);

  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <h4 className="flex-1 font-semibold">{kindNames[step.kind]}</h4>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Move step up"
          disabled={index === 0}
          onClick={() => move(workflow.id, step.id, -1)}
        >
          <ArrowUp aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Move step down"
          disabled={index === workflow.steps.length - 1}
          onClick={() => move(workflow.id, step.id, 1)}
        >
          <ArrowDown aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Remove step"
          onClick={() => {
            remove(workflow.id, step.id);
            onRemoved();
          }}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>

      {step.kind === "wait" && (
        <div className="space-y-4">
          <div className="flex justify-between">
            <Label>Days to wait</Label>
            <span className="font-medium tabular-nums">{step.days}</span>
          </div>
          <Slider
            aria-label="Days to wait"
            min={1}
            max={30}
            value={[step.days]}
            onValueChange={([days]) => days && save({ ...step, days })}
          />
        </div>
      )}

      {step.kind === "message" && (
        <>
          <Setting label="Channel" id="step-channel">
            <Choice
              id="step-channel"
              value={step.channel}
              options={[
                { value: "Preferred", label: "Their preferred channel" },
                ...channels.map((channel) => ({
                  value: channel,
                  label: channel,
                  icon: <ChannelIcon channel={channel} />,
                })),
              ]}
              onChange={(channel) => save({ ...step, channel: channel as Channel })}
            />
          </Setting>
          <Setting label="Template" id="step-template">
            <Choice
              id="step-template"
              value={step.templateId}
              options={templates.map((item) => ({ value: item.id, label: item.name }))}
              onChange={(templateId) => save({ ...step, templateId })}
            />
          </Setting>
          <p className="rounded-lg rounded-bl-sm bg-subtle p-3">
            {fill(
              templates.find((item) => item.id === step.templateId)?.body ?? "",
              contacts.find((contact) => contact.stage === workflow.trigger) ?? contacts[0],
            )}
          </p>
        </>
      )}

      {step.kind === "check" && (
        <RuleFields rule={step.rule} onChange={(rule) => save({ ...step, rule })} />
      )}
    </div>
  );
}

function RuleFields({ rule, onChange }: { rule: Rule; onChange: (rule: Rule) => void }) {
  const start: Record<Rule["field"], Rule> = {
    value: { field: "value", min: 100_000 },
    tag: { field: "tag", tag: "VIP" },
    channel: { field: "channel", channel: "WhatsApp" },
  };
  const matching = usePlatform(
    (state) => state.contacts.filter((item) => passes(rule, item)).length,
  );
  return (
    <>
      <Setting label="Look at" id="rule-field">
        <Choice
          id="rule-field"
          value={rule.field}
          options={[
            { value: "value", label: "Deal value" },
            { value: "tag", label: "Tag" },
            { value: "channel", label: "Preferred channel" },
          ]}
          onChange={(field) => onChange(start[field as Rule["field"]])}
        />
      </Setting>
      {rule.field === "value" && (
        <div className="space-y-4">
          <div className="flex justify-between">
            <Label>At least</Label>
            <span className="font-medium tabular-nums">{money(rule.min)}</span>
          </div>
          <Slider
            aria-label="Smallest deal value"
            min={0}
            max={600_000}
            step={20_000}
            value={[rule.min]}
            onValueChange={([min]) => min !== undefined && onChange({ field: "value", min })}
          />
        </div>
      )}
      {rule.field === "tag" && (
        <Setting label="Is tagged" id="rule-tag">
          <Choice
            id="rule-tag"
            value={rule.tag}
            options={tags.map((tag) => ({ value: tag, label: tag }))}
            onChange={(tag) => onChange({ field: "tag", tag: tag as Tag })}
          />
        </Setting>
      )}
      {rule.field === "channel" && (
        <Setting label="Is" id="rule-channel">
          <Choice
            id="rule-channel"
            value={rule.channel}
            options={channels.map((channel) => ({ value: channel, label: channel }))}
            onChange={(channel) => onChange({ field: "channel", channel: channel as Channel })}
          />
        </Setting>
      )}
      <p className="text-muted-foreground">{matching} contacts would pass today.</p>
    </>
  );
}

function Setting({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Choice({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: string;
  options: { value: string; label: string; icon?: ReactNode }[];
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.icon}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
