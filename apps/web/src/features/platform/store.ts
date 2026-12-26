"use client";

import { toast } from "sonner";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  type Activity,
  type Channel,
  type Contact,
  firstName,
  type Message,
  plan,
  type Run,
  type Step,
  type Tag,
  type Template,
  type Workflow,
} from "./model";
import { type Data, seed } from "./seed";

type Ui = {
  /** The contact open in the side panel. */
  openContact: string | null;
  /** The conversation open in the inbox. */
  conversation: string | null;
  /** The contact who is typing a reply right now. */
  typing: string | null;
};

type NewContact = Omit<Contact, "id" | "added" | "tags">;

type Actions = {
  showContact: (id: string | null) => void;
  showConversation: (id: string | null) => void;
  addContact: (input: NewContact) => string;
  updateContact: (id: string, patch: Partial<Omit<Contact, "id">>) => void;
  updateContacts: (ids: string[], patch: Partial<Pick<Contact, "stage" | "owner">>) => void;
  setTag: (ids: string[], tag: Tag, on: boolean) => void;
  removeContacts: (ids: string[]) => void;
  addNote: (contactId: string, text: string) => void;
  addWorkflow: () => string;
  updateWorkflow: (
    id: string,
    patch: Partial<Pick<Workflow, "name" | "enabled" | "trigger">>,
  ) => void;
  addStep: (workflowId: string, kind: Step["kind"], index: number) => string;
  updateStep: (workflowId: string, step: Step) => void;
  removeStep: (workflowId: string, stepId: string) => void;
  moveStep: (workflowId: string, stepId: string, by: -1 | 1) => void;
  testWorkflow: (workflowId: string, contactId: string) => void;
  addTemplate: () => string;
  updateTemplate: (id: string, patch: Partial<Omit<Template, "id">>) => void;
  removeTemplate: (id: string) => boolean;
  send: (contactId: string, channel: Channel, text: string) => void;
  markSeen: (contactId: string) => void;
  toggleSender: (channel: Channel) => void;
  nextDay: () => void;
  reset: () => void;
};

export type PlatformState = Data & Ui & Actions;

const uid = () => Math.random().toString(36).slice(2, 10);
const nowMinute = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

const replies = [
  "Sounds good, thank you!",
  "Can you share a few more details?",
  "Great, talk soon 🙂",
  "Let me check with my team and come back to you.",
  "Perfect 👍",
];

/** A stable number from a string, so the demo behaves the same on every visit. */
const hash = (text: string) =>
  [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);

const isClosed = (contact: Contact) => contact.stage === "Won" || contact.stage === "Lost";
const isRunning = (run: Run) => run.steps.some((step) => step.status === "scheduled");

/** Stops what is still planned for contacts whose deal has closed. Sent messages stay. */
function stopRuns(state: Data, closed: Contact[]) {
  const ids = new Set(closed.map((contact) => contact.id));
  const stopped = state.runs.filter((run) => ids.has(run.contactId) && isRunning(run));
  return {
    runs: state.runs.map((run) =>
      stopped.includes(run)
        ? {
            ...run,
            steps: run.steps.map((step) =>
              step.status === "scheduled" ? { ...step, status: "stopped" as const } : step,
            ),
          }
        : run,
    ),
    // Only workflows schedule messages, so every planned one belongs to a stopped run.
    messages: state.messages.filter(
      (message) => message.status !== "scheduled" || !ids.has(message.contactId),
    ),
    activity: stopped.map((run) => ({
      id: uid(),
      contactId: run.contactId,
      day: state.today,
      kind: "workflow" as const,
      text: `${state.workflows.find((item) => item.id === run.workflowId)?.name ?? "Workflow"} stopped, the deal closed`,
    })),
  };
}

/** Everything that happens when a contact lands in a new stage. */
function enterStage(state: Data, contact: Contact, minute: number) {
  const started = state.workflows.filter(
    (workflow) =>
      workflow.enabled &&
      workflow.trigger === contact.stage &&
      workflow.steps.length &&
      // Moving a deal away and back must not send everything twice. Closing stops the old runs first.
      (isClosed(contact) ||
        !state.runs.some(
          (run) => run.workflowId === workflow.id && run.contactId === contact.id && isRunning(run),
        )),
  );
  const runs: Run[] = [];
  const messages: Message[] = [];
  for (const workflow of started) {
    const result = plan(workflow, contact, state.templates, state.today, minute, uid);
    runs.push(result.run);
    messages.push(...result.messages);
  }
  const activity: Activity[] = [
    {
      id: uid(),
      contactId: contact.id,
      day: state.today,
      kind: "stage",
      text: `Moved to ${contact.stage}`,
    },
    ...started.map((workflow) => ({
      id: uid(),
      contactId: contact.id,
      day: state.today,
      kind: "workflow" as const,
      text: `${workflow.name} started`,
    })),
  ];
  return { started, runs, messages, activity };
}

function announce(names: string[], started: string[], planned: number) {
  if (!started.length) return;
  const who = names.length === 1 ? names[0] : `${names.length} contacts`;
  toast.success(`${[...new Set(started)].join(" and ")} started for ${who}`, {
    description: `${planned} ${planned === 1 ? "message" : "messages"} planned. See Workflows → Runs.`,
  });
}

const emptyUi: Ui = { openContact: null, conversation: null, typing: null };

export const usePlatform = create<PlatformState>()(
  persist(
    (set, get) => {
      /** Applies a change to some contacts and starts workflows for any that changed stage. */
      function changeContacts(ids: string[], patch: Partial<Omit<Contact, "id">>) {
        const state = get();
        const minute = nowMinute();
        const moved: Contact[] = [];
        const runs: Run[] = [];
        const messages: Message[] = [];
        const activity: Activity[] = [];
        const started: string[] = [];

        const contacts = state.contacts.map((contact) => {
          if (!ids.includes(contact.id)) return contact;
          const next = { ...contact, ...patch };
          if (patch.stage && patch.stage !== contact.stage) {
            moved.push(next);
            const result = enterStage(state, next, minute);
            runs.push(...result.runs);
            messages.push(...result.messages);
            activity.push(...result.activity);
            started.push(...result.started.map((workflow) => workflow.name));
          }
          if (patch.owner && patch.owner !== contact.owner) {
            activity.push({
              id: uid(),
              contactId: contact.id,
              day: state.today,
              kind: "owner",
              text: `Assigned to ${patch.owner}`,
            });
          }
          return next;
        });

        const left = stopRuns(state, moved.filter(isClosed));
        set({
          contacts,
          runs: [...runs, ...left.runs],
          messages: [...left.messages, ...messages],
          activity: [...activity, ...left.activity, ...state.activity],
        });
        announce(
          moved.map((contact) => contact.name),
          started,
          messages.length,
        );
      }

      function editWorkflow(id: string, change: (workflow: Workflow) => Workflow) {
        set((state) => ({
          workflows: state.workflows.map((workflow) =>
            workflow.id === id ? change(workflow) : workflow,
          ),
        }));
      }

      return {
        ...seed(),
        ...emptyUi,

        showContact: (id) => set({ openContact: id }),
        showConversation: (id) => {
          set({ conversation: id });
          if (id) get().markSeen(id);
        },

        addContact: (input) => {
          const contact: Contact = { ...input, id: uid(), added: get().today, tags: [] };
          const state = get();
          const added: Activity = {
            id: uid(),
            contactId: contact.id,
            day: state.today,
            kind: "added",
            text: `Added by ${contact.owner}`,
          };
          set({ contacts: [contact, ...state.contacts], activity: [added, ...state.activity] });
          if (contact.stage !== "New") {
            const result = enterStage(get(), contact, nowMinute());
            set((now) => ({
              runs: [...result.runs, ...now.runs],
              messages: [...now.messages, ...result.messages],
              activity: [...result.activity, ...now.activity],
            }));
            announce(
              [contact.name],
              result.started.map((workflow) => workflow.name),
              result.messages.length,
            );
          }
          return contact.id;
        },

        updateContact: (id, patch) => changeContacts([id], patch),
        updateContacts: (ids, patch) => changeContacts(ids, patch),

        setTag: (ids, tag, on) =>
          set((state) => ({
            contacts: state.contacts.map((contact) => {
              if (!ids.includes(contact.id)) return contact;
              const without = contact.tags.filter((item) => item !== tag);
              return { ...contact, tags: on ? [...without, tag] : without };
            }),
          })),

        removeContacts: (ids) =>
          set((state) => ({
            contacts: state.contacts.filter((contact) => !ids.includes(contact.id)),
            messages: state.messages.filter((message) => !ids.includes(message.contactId)),
            runs: state.runs.filter((run) => !ids.includes(run.contactId)),
            notes: state.notes.filter((note) => !ids.includes(note.contactId)),
            activity: state.activity.filter((item) => !ids.includes(item.contactId)),
            openContact:
              state.openContact && ids.includes(state.openContact) ? null : state.openContact,
            conversation:
              state.conversation && ids.includes(state.conversation) ? null : state.conversation,
          })),

        addNote: (contactId, text) =>
          set((state) => ({
            notes: [{ id: uid(), contactId, text, day: state.today }, ...state.notes],
            activity: [
              { id: uid(), contactId, day: state.today, kind: "note", text: "Note added" },
              ...state.activity,
            ],
          })),

        addWorkflow: () => {
          const id = uid();
          const workflow: Workflow = {
            id,
            name: "Untitled workflow",
            enabled: false,
            trigger: "Qualified",
            steps: [{ id: uid(), kind: "message", channel: "Preferred", templateId: "t1" }],
          };
          set((state) => ({ workflows: [...state.workflows, workflow] }));
          return id;
        },

        updateWorkflow: (id, patch) => editWorkflow(id, (workflow) => ({ ...workflow, ...patch })),

        addStep: (workflowId, kind, index) => {
          const id = uid();
          const templateId = get().templates[0]?.id ?? "";
          const step: Step =
            kind === "wait"
              ? { id, kind, days: 1 }
              : kind === "check"
                ? { id, kind, rule: { field: "value", min: 100000 } }
                : { id, kind, channel: "Preferred", templateId };
          editWorkflow(workflowId, (workflow) => ({
            ...workflow,
            steps: [...workflow.steps.slice(0, index), step, ...workflow.steps.slice(index)],
          }));
          return id;
        },

        updateStep: (workflowId, step) =>
          editWorkflow(workflowId, (workflow) => ({
            ...workflow,
            steps: workflow.steps.map((item) => (item.id === step.id ? step : item)),
          })),

        removeStep: (workflowId, stepId) =>
          editWorkflow(workflowId, (workflow) => ({
            ...workflow,
            steps: workflow.steps.filter((item) => item.id !== stepId),
          })),

        moveStep: (workflowId, stepId, by) =>
          editWorkflow(workflowId, (workflow) => {
            const from = workflow.steps.findIndex((item) => item.id === stepId);
            const to = from + by;
            if (from < 0 || to < 0 || to >= workflow.steps.length) return workflow;
            const steps = [...workflow.steps];
            const [moved] = steps.splice(from, 1);
            if (moved) steps.splice(to, 0, moved);
            return { ...workflow, steps };
          }),

        testWorkflow: (workflowId, contactId) => {
          const state = get();
          const workflow = state.workflows.find((item) => item.id === workflowId);
          const contact = state.contacts.find((item) => item.id === contactId);
          if (!workflow || !contact) return;
          const result = plan(
            { ...workflow, name: `${workflow.name} (test)` },
            contact,
            state.templates,
            state.today,
            nowMinute(),
            uid,
          );
          set({
            runs: [{ ...result.run, workflowId }, ...state.runs],
            messages: [...state.messages, ...result.messages],
          });
          toast.success(`Test run started for ${contact.name}`, {
            description: `${result.messages.length} messages planned. Nothing leaves the demo.`,
          });
        },

        addTemplate: () => {
          const id = uid();
          const template: Template = {
            id,
            name: "New template",
            subject: "A note for {{first_name}}",
            body: "Hi {{first_name}}, ",
            buttons: [],
          };
          set((state) => ({ templates: [...state.templates, template] }));
          return id;
        },

        updateTemplate: (id, patch) =>
          set((state) => ({
            templates: state.templates.map((template) =>
              template.id === id ? { ...template, ...patch } : template,
            ),
          })),

        removeTemplate: (id) => {
          const used = get().workflows.some((workflow) =>
            workflow.steps.some((step) => step.kind === "message" && step.templateId === id),
          );
          if (used) {
            toast.error("This template is used by a workflow", {
              description: "Change those steps to another template first.",
            });
            return false;
          }
          set((state) => ({ templates: state.templates.filter((template) => template.id !== id) }));
          return true;
        },

        send: (contactId, channel, text) => {
          const state = get();
          const contact = state.contacts.find((item) => item.id === contactId);
          if (!contact || !text.trim()) return;
          if (state.senders.find((sender) => sender.channel === channel)?.paused) {
            toast.error(`${channel} sending is paused`, {
              description: "Turn it back on under Channels → Senders.",
            });
            return;
          }
          const id = uid();
          const minute = nowMinute();
          const message: Message = {
            id,
            contactId,
            channel,
            from: "us",
            text: text.trim(),
            day: state.today,
            minute,
            status: "sent",
          };
          set({
            messages: [...state.messages, message],
            activity: [
              {
                id: uid(),
                contactId,
                day: state.today,
                kind: "message",
                text: `${channel} message sent`,
              },
              ...state.activity,
            ],
          });

          const setStatus = (status: Message["status"]) =>
            set((now) => ({
              messages: now.messages.map((item) => (item.id === id ? { ...item, status } : item)),
            }));
          setTimeout(() => setStatus("delivered"), 700);
          setTimeout(() => {
            setStatus("read");
            set({ typing: contactId });
          }, 1600);
          setTimeout(() => {
            const now = get();
            if (!now.contacts.some((item) => item.id === contactId)) return set({ typing: null });
            const reply: Message = {
              id: uid(),
              contactId,
              channel,
              from: "them",
              text: replies[hash(id) % replies.length] ?? "Thanks!",
              day: now.today,
              minute: nowMinute(),
              status: "delivered",
              seen: now.conversation === contactId,
            };
            set({ typing: null, messages: [...now.messages, reply] });
          }, 3400);
        },

        markSeen: (contactId) =>
          set((state) => ({
            messages: state.messages.map((message) =>
              message.contactId === contactId && message.from === "them" && !message.seen
                ? { ...message, seen: true }
                : message,
            ),
          })),

        toggleSender: (channel) =>
          set((state) => ({
            senders: state.senders.map((sender) =>
              sender.channel === channel ? { ...sender, paused: !sender.paused } : sender,
            ),
          })),

        nextDay: () => {
          const state = get();
          const today = state.today + 1;
          const due = state.messages.filter(
            (message) => message.status === "scheduled" && message.day <= today,
          );
          const dueIds = new Set(due.map((message) => message.id));
          const answers: Message[] = due
            .filter((message) => hash(message.id) % 2 === 0)
            .map((message) => ({
              ...message,
              id: uid(),
              from: "them",
              text: replies[hash(message.id) % replies.length] ?? "Thanks!",
              minute: message.minute + 25,
              status: "delivered",
              via: undefined,
              seen: false,
            }));
          set({
            today,
            messages: [
              ...state.messages.map((message) =>
                dueIds.has(message.id) ? { ...message, status: "delivered" as const } : message,
              ),
              ...answers,
            ],
            runs: state.runs.map((run) => ({
              ...run,
              steps: run.steps.map((step) =>
                step.status === "scheduled" && step.day <= today
                  ? { ...step, status: "done" as const }
                  : step,
              ),
            })),
            activity: [
              ...due.map((message) => ({
                id: uid(),
                contactId: message.contactId,
                day: today,
                kind: "message" as const,
                text: `${message.channel} message sent by ${message.via ?? "a workflow"}`,
              })),
              ...state.activity,
            ],
          });
          toast(`A day has passed`, {
            description: due.length
              ? `${due.length} scheduled ${due.length === 1 ? "message was" : "messages were"} sent, and ${answers.length} ${answers.length === 1 ? "person" : "people"} replied.`
              : "Nothing was scheduled for today.",
          });
        },

        reset: () => {
          set({ ...seed(), ...emptyUi });
          toast("The demo is back to how it started");
        },
      };
    },
    {
      name: "platform-demo",
      version: 1,
      storage: createJSONStorage(() => window.localStorage),
      // Restored after the first render, so the server's HTML and the browser's first render match.
      skipHydration: true,
      partialize: ({
        today,
        contacts,
        templates,
        workflows,
        messages,
        runs,
        notes,
        activity,
        senders,
      }) => ({
        today,
        contacts,
        templates,
        workflows,
        messages,
        runs,
        notes,
        activity,
        senders,
      }),
    },
  ),
);

/** The first name of whoever owns a contact, for short labels. */
export const ownerFirst = (contact: Contact) => firstName(contact.owner);
