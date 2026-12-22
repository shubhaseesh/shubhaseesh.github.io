export const stages = ["New", "Contacted", "Won"] as const;
export const channels = ["WhatsApp", "Email", "SMS", "RCS"] as const;
export type Stage = (typeof stages)[number];
export type Channel = (typeof channels)[number];

export type Customer = { id: number; name: string; city: string; stage: Stage; channel: Channel };
export type Step =
  | { id: number; kind: "message"; channel: Channel | "Preferred" }
  | { id: number; kind: "wait"; days: number };
export type Run = { id: number; customer: string; events: { day: number; channel: Channel }[] };

/** The board, table, workflow and messages all read this one state. */
export type State = {
  customers: Customer[];
  trigger: Stage;
  steps: Step[];
  runs: Run[];
  template: string;
  nextId: number;
};

export type Action =
  | { type: "edit"; id: number; change: Partial<Omit<Customer, "id">> }
  | { type: "addCustomer" }
  | { type: "trigger"; stage: Stage }
  | { type: "addStep"; kind: Step["kind"] }
  | { type: "editStep"; step: Step }
  | { type: "removeStep"; id: number }
  | { type: "template"; text: string };

export const initial: State = {
  customers: [
    { id: 1, name: "Asha Rao", city: "Mysuru", stage: "New", channel: "WhatsApp" },
    { id: 2, name: "Imran Qureshi", city: "Lucknow", stage: "New", channel: "SMS" },
    { id: 3, name: "Meera Nair", city: "Kochi", stage: "Contacted", channel: "Email" },
    { id: 4, name: "Rohan Das", city: "Kolkata", stage: "Won", channel: "RCS" },
  ],
  trigger: "Contacted",
  steps: [
    { id: 5, kind: "message", channel: "Preferred" },
    { id: 6, kind: "wait", days: 2 },
    { id: 7, kind: "message", channel: "Email" },
  ],
  runs: [],
  template: "Hi {name}, thanks for your interest. Shall we set up a call this week?",
  nextId: 8,
};

/** Works out when each message would go to one customer. */
export function plan(steps: Step[], customer: Customer): Run["events"] {
  let day = 0;
  return steps.flatMap((step) => {
    if (step.kind === "wait") {
      day += step.days;
      return [];
    }
    return [{ day, channel: step.channel === "Preferred" ? customer.channel : step.channel }];
  });
}

export function reducer(state: State, action: Action): State {
  const id = state.nextId;
  switch (action.type) {
    case "edit": {
      const before = state.customers.find((customer) => customer.id === action.id);
      if (!before) return state;
      const after = { ...before, ...action.change };
      const starts = after.stage !== before.stage && after.stage === state.trigger;
      const run = { id, customer: after.name, events: plan(state.steps, after) };
      return {
        ...state,
        customers: state.customers.map((customer) => (customer.id === after.id ? after : customer)),
        runs: starts ? [run, ...state.runs].slice(0, 5) : state.runs,
        nextId: id + 1,
      };
    }
    case "addCustomer": {
      const added: Customer = {
        id,
        name: "New customer",
        city: "",
        stage: "New",
        channel: "Email",
      };
      return { ...state, customers: [...state.customers, added], nextId: id + 1 };
    }
    case "trigger":
      return { ...state, trigger: action.stage };
    case "addStep": {
      const step: Step =
        action.kind === "wait"
          ? { id, kind: "wait", days: 1 }
          : { id, kind: "message", channel: "Preferred" };
      return { ...state, steps: [...state.steps, step], nextId: id + 1 };
    }
    case "editStep":
      return {
        ...state,
        steps: state.steps.map((step) => (step.id === action.step.id ? action.step : step)),
      };
    case "removeStep":
      return { ...state, steps: state.steps.filter((step) => step.id !== action.id) };
    case "template":
      return { ...state, template: action.text };
  }
}

const gsm =
  /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\[~\]|€]*$/;

/** Text messages are billed in parts. One emoji or Hindi letter makes each part much shorter. */
export function smsParts(text: string) {
  const plain = gsm.test(text);
  const length = plain ? text.length + (text.match(/[\^{}\\[~\]|€]/g)?.length ?? 0) : text.length;
  const [single, joined] = plain ? [160, 153] : [70, 67];
  return { length, parts: length <= single ? 1 : Math.ceil(length / joined) };
}
