/** Types, fixed lists and pure helpers shared by every module of the platform demo. */

export const stages = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"] as const;
export const channels = ["WhatsApp", "Email", "SMS", "RCS"] as const;
export const owners = ["Aditi Sharma", "Kabir Mehta", "Nisha Thomas"] as const;
export const tags = ["Hot lead", "VIP", "Referral", "Returning", "Enterprise"] as const;
export const variables = ["first_name", "company", "city", "owner"] as const;

export type Stage = (typeof stages)[number];
export type Channel = (typeof channels)[number];
export type Owner = (typeof owners)[number];
export type Tag = (typeof tags)[number];

export type Contact = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  city: string;
  stage: Stage;
  /** Deal value in rupees. */
  value: number;
  owner: Owner;
  channel: Channel;
  tags: Tag[];
  /** Days are counted from the day the demo starts, so history has negative days. */
  added: number;
};

export type Note = { id: string; contactId: string; text: string; day: number };

export type Activity = {
  id: string;
  contactId: string;
  day: number;
  kind: "added" | "stage" | "note" | "message" | "workflow" | "owner";
  text: string;
};

export type Template = {
  id: string;
  name: string;
  subject: string;
  body: string;
  /** Quick replies, shown as buttons on WhatsApp and RCS. */
  buttons: string[];
};

export type Rule =
  | { field: "value"; min: number }
  | { field: "tag"; tag: Tag }
  | { field: "channel"; channel: Channel };

export type Step =
  | { id: string; kind: "message"; channel: Channel | "Preferred"; templateId: string }
  | { id: string; kind: "wait"; days: number }
  | { id: string; kind: "check"; rule: Rule };

export type Workflow = {
  id: string;
  name: string;
  enabled: boolean;
  trigger: Stage;
  steps: Step[];
};

export type RunStep = {
  stepId: string;
  day: number;
  label: string;
  status: "done" | "scheduled" | "stopped";
};

export type Run = {
  id: string;
  workflowId: string;
  contactId: string;
  started: number;
  steps: RunStep[];
};

export type Message = {
  id: string;
  contactId: string;
  channel: Channel;
  from: "us" | "them";
  text: string;
  day: number;
  /** Minutes after midnight. */
  minute: number;
  status: "scheduled" | "sent" | "delivered" | "read";
  /** The workflow that sent it, if any. */
  via?: string;
  seen?: boolean;
};

export type Sender = {
  channel: Channel;
  name: string;
  address: string;
  dailyLimit: number;
  paused: boolean;
};

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

/** Puts a contact's details into a template's {{variables}}. */
export function fill(text: string, contact: Contact | undefined) {
  const values: Record<(typeof variables)[number], string> = {
    first_name: contact ? firstName(contact.name) : "there",
    company: contact?.company || "your team",
    city: contact?.city || "your city",
    owner: contact ? firstName(contact.owner) : "our team",
  };
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key: string) =>
    key in values ? values[key as keyof typeof values] : match,
  );
}

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const shortRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** ₹1,20,000 */
export const money = (value: number) => rupees.format(value);
/** ₹1.2L */
export const shortMoney = (value: number) => shortRupees.format(value);

export function dayLabel(day: number, today: number) {
  const diff = day - today;
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  return diff < 0 ? `${-diff} days ago` : `In ${diff} days`;
}

export function timeLabel(minute: number) {
  const hours = Math.floor(minute / 60) % 24;
  const mins = String(minute % 60).padStart(2, "0");
  return `${hours % 12 || 12}:${mins} ${hours < 12 ? "am" : "pm"}`;
}

export function ruleLabel(rule: Rule) {
  if (rule.field === "value") return `Deal is worth at least ${money(rule.min)}`;
  if (rule.field === "tag") return `Tagged ${rule.tag}`;
  return `Prefers ${rule.channel}`;
}

export function passes(rule: Rule, contact: Contact) {
  if (rule.field === "value") return contact.value >= rule.min;
  if (rule.field === "tag") return contact.tags.includes(rule.tag);
  return contact.channel === rule.channel;
}

export function stepLabel(step: Step, templates: Template[]) {
  if (step.kind === "wait") return `Wait ${step.days} ${step.days === 1 ? "day" : "days"}`;
  if (step.kind === "check") return ruleLabel(step.rule);
  const template = templates.find((item) => item.id === step.templateId);
  const channel = step.channel === "Preferred" ? "preferred channel" : step.channel;
  return `Send “${template?.name ?? "Missing template"}” on ${channel}`;
}

const gsm =
  /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\[~\]|€]*$/;

/** Text messages are billed in parts. One emoji or Hindi letter makes each part much shorter. */
export function smsParts(text: string) {
  const plain = gsm.test(text);
  const length = plain ? text.length + (text.match(/[\^{}\\[~\]|€]/g)?.length ?? 0) : text.length;
  const [single, joined] = plain ? [160, 153] : [70, 67];
  return { length, plain, parts: length <= single ? 1 : Math.ceil(length / joined) };
}

/**
 * Works out what a workflow does for one contact, starting today.
 * Checks run when the workflow starts; a failed check stops every step after it.
 */
export function plan(
  workflow: Workflow,
  contact: Contact,
  templates: Template[],
  today: number,
  minute: number,
  newId: () => string,
): { run: Run; messages: Message[] } {
  let day = today;
  let stopped = false;
  const steps: RunStep[] = [];
  const messages: Message[] = [];

  for (const step of workflow.steps) {
    const label = stepLabel(step, templates);
    if (stopped) {
      steps.push({ stepId: step.id, day, label, status: "stopped" });
      continue;
    }
    if (step.kind === "wait") day += step.days;
    if (step.kind === "check" && !passes(step.rule, contact)) {
      stopped = true;
      steps.push({ stepId: step.id, day, label, status: "stopped" });
      continue;
    }
    if (step.kind === "message") {
      const template = templates.find((item) => item.id === step.templateId);
      messages.push({
        id: newId(),
        contactId: contact.id,
        channel: step.channel === "Preferred" ? contact.channel : step.channel,
        from: "us",
        text: fill(template?.body ?? "", contact),
        day,
        minute,
        status: day <= today ? "delivered" : "scheduled",
        via: workflow.name,
      });
    }
    steps.push({ stepId: step.id, day, label, status: day <= today ? "done" : "scheduled" });
  }

  return {
    run: { id: newId(), workflowId: workflow.id, contactId: contact.id, started: today, steps },
    messages,
  };
}
