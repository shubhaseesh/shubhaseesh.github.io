import type {
  Activity,
  Channel,
  Contact,
  Message,
  Note,
  Owner,
  Run,
  Sender,
  Stage,
  Tag,
  Template,
  Workflow,
} from "./model";

/** Made-up people and businesses. Any likeness to a real one is chance. */
// biome-ignore format: one person per line reads like a table
const people: [string, string, string, Stage, number, Channel, Owner, Tag[], number][] = [
  ["Asha Rao", "Kaveri Organics", "Mysuru", "New", 45000, "WhatsApp", "Aditi Sharma", ["Hot lead"], -1],
  ["Imran Qureshi", "Nawab Caterers", "Lucknow", "New", 120000, "SMS", "Kabir Mehta", ["Referral"], -2],
  ["Meera Nair", "Backwater Stays", "Kochi", "Contacted", 240000, "Email", "Nisha Thomas", ["VIP"], -9],
  ["Rohan Das", "Howrah Hardware", "Kolkata", "Won", 80000, "RCS", "Aditi Sharma", ["Returning"], -40],
  ["Priya Menon", "Lotus Dental Care", "Chennai", "Qualified", 150000, "WhatsApp", "Kabir Mehta", ["Hot lead"], -12],
  ["Vikram Singh", "Thar Textiles", "Jaipur", "Proposal", 320000, "Email", "Nisha Thomas", ["Enterprise"], -20],
  ["Sneha Kulkarni", "Pune Pedal Co.", "Pune", "Contacted", 60000, "WhatsApp", "Aditi Sharma", [], -6],
  ["Farhan Ali", "Charminar Optics", "Hyderabad", "New", 35000, "WhatsApp", "Nisha Thomas", [], 0],
  ["Ananya Iyer", "Mylapore Music School", "Chennai", "Qualified", 90000, "Email", "Aditi Sharma", ["Referral"], -15],
  ["Karthik Gowda", "Coorg Coffee Traders", "Madikeri", "Proposal", 550000, "Email", "Kabir Mehta", ["Enterprise", "VIP"], -25],
  ["Zoya Khan", "Chikan Craft House", "Lucknow", "Won", 110000, "WhatsApp", "Nisha Thomas", ["Returning"], -33],
  ["Harpreet Kaur", "Amritsar Agro", "Amritsar", "Lost", 200000, "SMS", "Kabir Mehta", [], -45],
  ["Neel Banerjee", "Park Street Bakery", "Kolkata", "New", 25000, "RCS", "Aditi Sharma", [], -3],
  ["Divya Joshi", "Doon Wellness", "Dehradun", "Contacted", 75000, "WhatsApp", "Kabir Mehta", ["Hot lead"], -5],
  ["Rahul Verma", "Ganga Logistics", "Varanasi", "Qualified", 410000, "Email", "Nisha Thomas", ["Enterprise"], -18],
  ["Lakshmi Pillai", "Kovalam Ayurveda", "Thiruvananthapuram", "Proposal", 180000, "WhatsApp", "Aditi Sharma", ["VIP"], -22],
  ["Aman Saxena", "Saxena Sweets", "Agra", "Won", 65000, "SMS", "Kabir Mehta", [], -28],
  ["Pooja Shetty", "Mangaluru Fisheries", "Mangaluru", "New", 140000, "WhatsApp", "Nisha Thomas", ["Referral"], -1],
  ["Siddharth Bose", "Shillong Treks", "Shillong", "Contacted", 55000, "RCS", "Aditi Sharma", [], -8],
  ["Fatima Ansari", "Bhopal Leatherworks", "Bhopal", "Lost", 95000, "Email", "Nisha Thomas", [], -38],
  ["Gaurav Patil", "Nashik Vineyards", "Nashik", "Qualified", 270000, "WhatsApp", "Kabir Mehta", ["Hot lead"], -11],
  ["Tanvi Desai", "Surat Silk Studio", "Surat", "Won", 360000, "Email", "Aditi Sharma", ["VIP", "Returning"], -30],
  ["Manoj Yadav", "Patna Prints", "Patna", "New", 40000, "SMS", "Kabir Mehta", [], -4],
  ["Ritu Malhotra", "Delhi Dance Academy", "New Delhi", "Proposal", 85000, "WhatsApp", "Nisha Thomas", [], -16],
];

const contacts: Contact[] = people.map(
  ([name, company, city, stage, value, channel, owner, contactTags, added], i) => {
    const [first = "", last = ""] = name.toLowerCase().split(" ");
    return {
      id: `c${i + 1}`,
      name,
      company,
      city,
      stage,
      value,
      channel,
      owner,
      tags: contactTags,
      added,
      email: `${first}.${last}@${company.toLowerCase().replace(/[^a-z]/g, "")}.example`,
      phone: `+91 90000 ${String(10101 + i * 1373).slice(0, 5)}`,
    };
  },
);

const templates: Template[] = [
  {
    id: "t1",
    name: "Welcome",
    subject: "Good to meet you, {{first_name}}",
    body: "Hi {{first_name}}, thanks for talking to us! I'm {{owner}}, and I'll help {{company}} get started. Shall we set up a call this week?",
    buttons: ["Yes, call me", "Not now"],
  },
  {
    id: "t2",
    name: "Proposal follow-up",
    subject: "Your proposal for {{company}}",
    body: "Hi {{first_name}}, did you get a chance to look at the proposal for {{company}}? Happy to walk you through it.",
    buttons: ["Let's talk", "Need more time"],
  },
  {
    id: "t3",
    name: "Welcome aboard",
    subject: "Welcome aboard, {{first_name}} 🎉",
    body: "Welcome aboard, {{first_name}}! 🎉 Your account for {{company}} is ready. Reply here any time you need a hand.",
    buttons: ["Show me around"],
  },
  {
    id: "t4",
    name: "Win-back",
    subject: "We've been busy, {{first_name}}",
    body: "Hi {{first_name}}, it's been a while! We've built a few things {{company}} asked for. Want a quick tour?",
    buttons: ["Show me", "Maybe later"],
  },
  {
    id: "t5",
    name: "Call reminder",
    subject: "See you tomorrow",
    body: "Reminder: your call with {{owner}} is tomorrow at 11 am. Reply 1 to confirm or 2 to pick another time.",
    buttons: ["Confirm", "Reschedule"],
  },
  {
    id: "t6",
    name: "Week one check-in",
    subject: "How's it going, {{first_name}}?",
    body: "Hi {{first_name}}, it's been a week! How is {{company}} finding things? Reply with anything we can do better.",
    buttons: ["All good", "Need help"],
  },
];

const workflows: Workflow[] = [
  {
    id: "w1",
    name: "Welcome journey",
    enabled: true,
    trigger: "Contacted",
    steps: [
      { id: "s1", kind: "message", channel: "Preferred", templateId: "t1" },
      { id: "s2", kind: "wait", days: 2 },
      { id: "s3", kind: "message", channel: "Email", templateId: "t5" },
    ],
  },
  {
    id: "w2",
    name: "Proposal follow-up",
    enabled: true,
    trigger: "Proposal",
    steps: [
      { id: "s4", kind: "check", rule: { field: "value", min: 100000 } },
      { id: "s5", kind: "message", channel: "WhatsApp", templateId: "t2" },
      { id: "s6", kind: "wait", days: 3 },
      { id: "s7", kind: "message", channel: "SMS", templateId: "t5" },
    ],
  },
  {
    id: "w3",
    name: "Onboarding",
    enabled: true,
    trigger: "Won",
    steps: [
      { id: "s8", kind: "message", channel: "Preferred", templateId: "t3" },
      { id: "s9", kind: "wait", days: 7 },
      { id: "s10", kind: "check", rule: { field: "tag", tag: "VIP" } },
      { id: "s11", kind: "message", channel: "Email", templateId: "t6" },
    ],
  },
  {
    id: "w4",
    name: "Win-back",
    enabled: false,
    trigger: "Lost",
    steps: [
      { id: "s12", kind: "wait", days: 30 },
      { id: "s13", kind: "message", channel: "Email", templateId: "t4" },
    ],
  },
];

let count = 0;
const say = (
  contactId: string,
  channel: Channel,
  from: Message["from"],
  text: string,
  day: number,
  minute: number,
  extra: Partial<Message> = {},
): Message => ({
  id: `m${++count}`,
  contactId,
  channel,
  from,
  text,
  day,
  minute,
  status: from === "us" ? "read" : "delivered",
  seen: true,
  ...extra,
});

const messages: Message[] = [
  say(
    "c3",
    "Email",
    "us",
    "Hi Meera, thanks for talking to us! I'm Nisha, and I'll help Backwater Stays get started. Shall we set up a call this week?",
    -1,
    570,
    { via: "Welcome journey" },
  ),
  say("c3", "Email", "them", "Thursday works. Could you also send pricing for 12 rooms?", -1, 615),
  say("c3", "Email", "us", "Done! Pricing is attached. Talk Thursday 🙂", -1, 640),
  say(
    "c3",
    "Email",
    "us",
    "Reminder: your call with Nisha is tomorrow at 11 am. Reply 1 to confirm or 2 to pick another time.",
    1,
    570,
    { status: "scheduled", via: "Welcome journey" },
  ),
  say("c5", "WhatsApp", "them", "Hi! Do you integrate with our clinic booking app?", -2, 660),
  say("c5", "WhatsApp", "us", "Yes, we do. I can show you on a call. Does 4 pm work?", -2, 672),
  say("c5", "WhatsApp", "them", "4 pm is perfect 👍", -2, 690),
  say("c5", "WhatsApp", "them", "Also, can three of my staff use the same number?", 0, 545, {
    seen: false,
  }),
  say(
    "c7",
    "WhatsApp",
    "us",
    "Hi Sneha, thanks for talking to us! I'm Aditi, and I'll help Pune Pedal Co. get started. Shall we set up a call this week?",
    -4,
    600,
    { via: "Welcome journey" },
  ),
  say("c7", "WhatsApp", "them", "Yes, call me", -4, 640),
  say(
    "c14",
    "WhatsApp",
    "us",
    "Hi Divya, thanks for talking to us! I'm Kabir, and I'll help Doon Wellness get started. Shall we set up a call this week?",
    -3,
    610,
    { via: "Welcome journey" },
  ),
  say("c14", "WhatsApp", "them", "Not now, maybe after Diwali", -3, 700),
  say("c14", "WhatsApp", "them", "Actually, can we talk tomorrow? Our plans changed.", 0, 590, {
    seen: false,
  }),
  say(
    "c10",
    "Email",
    "us",
    "Hi Karthik, did you get a chance to look at the proposal for Coorg Coffee Traders? Happy to walk you through it.",
    -2,
    560,
    { via: "Proposal follow-up" },
  ),
  say(
    "c10",
    "Email",
    "them",
    "Looks good. Our finance team wants a 3-year price. Can you share it?",
    -1,
    820,
    { seen: false },
  ),
  say(
    "c19",
    "RCS",
    "us",
    "Hi Siddharth, thanks for talking to us! I'm Aditi, and I'll help Shillong Treks get started. Shall we set up a call this week?",
    -7,
    600,
    { via: "Welcome journey" },
  ),
  say("c19", "RCS", "them", "Yes, call me", -7, 615),
  say(
    "c22",
    "Email",
    "us",
    "Welcome aboard, Tanvi! 🎉 Your account for Surat Silk Studio is ready. Reply here any time you need a hand.",
    -5,
    600,
    { via: "Onboarding" },
  ),
  say("c22", "Email", "them", "Thank you! The team is already using it.", -5, 760),
  say(
    "c22",
    "Email",
    "us",
    "Hi Tanvi, it's been a week! How is Surat Silk Studio finding things? Reply with anything we can do better.",
    2,
    600,
    { status: "scheduled", via: "Onboarding" },
  ),
  say("c2", "SMS", "them", "Saw your ad. What does it cost for a team of 8?", -1, 1110),
  say(
    "c2",
    "SMS",
    "us",
    "Hi Imran, plans start at ₹2,000 a month for 8 people. Want a demo?",
    -1,
    1125,
  ),
  say("c11", "WhatsApp", "them", "Can I add my second shop to the same account?", 0, 610, {
    seen: false,
  }),
  say(
    "c24",
    "WhatsApp",
    "us",
    "Hi Ritu, did you get a chance to look at the proposal for Delhi Dance Academy? Happy to walk you through it.",
    -3,
    600,
  ),
  say(
    "c16",
    "WhatsApp",
    "us",
    "Hi Lakshmi, did you get a chance to look at the proposal for Kovalam Ayurveda? Happy to walk you through it.",
    -4,
    600,
    { via: "Proposal follow-up" },
  ),
  say("c16", "WhatsApp", "them", "Need more time", -4, 760),
  say(
    "c16",
    "SMS",
    "us",
    "Reminder: your call with Aditi is tomorrow at 11 am. Reply 1 to confirm or 2 to pick another time.",
    -1,
    600,
    { via: "Proposal follow-up", status: "delivered" },
  ),
];

const runs: Run[] = [
  {
    id: "r1",
    workflowId: "w1",
    contactId: "c3",
    started: -1,
    steps: [
      { stepId: "s1", day: -1, label: "Send “Welcome” on preferred channel", status: "done" },
      { stepId: "s2", day: 1, label: "Wait 2 days", status: "scheduled" },
      { stepId: "s3", day: 1, label: "Send “Call reminder” on Email", status: "scheduled" },
    ],
  },
  {
    id: "r2",
    workflowId: "w2",
    contactId: "c16",
    started: -4,
    steps: [
      { stepId: "s4", day: -4, label: "Deal is worth at least ₹1,00,000", status: "done" },
      { stepId: "s5", day: -4, label: "Send “Proposal follow-up” on WhatsApp", status: "done" },
      { stepId: "s6", day: -1, label: "Wait 3 days", status: "done" },
      { stepId: "s7", day: -1, label: "Send “Call reminder” on SMS", status: "done" },
    ],
  },
  {
    id: "r3",
    workflowId: "w3",
    contactId: "c22",
    started: -5,
    steps: [
      {
        stepId: "s8",
        day: -5,
        label: "Send “Welcome aboard” on preferred channel",
        status: "done",
      },
      { stepId: "s9", day: 2, label: "Wait 7 days", status: "scheduled" },
      { stepId: "s10", day: 2, label: "Tagged VIP", status: "scheduled" },
      { stepId: "s11", day: 2, label: "Send “Week one check-in” on Email", status: "scheduled" },
    ],
  },
];

const notes: Note[] = [
  { id: "n1", contactId: "c3", day: -1, text: "Wants pricing for 12 rooms. Call on Thursday." },
  { id: "n2", contactId: "c10", day: -2, text: "Decision by the finance team, not the founder." },
  { id: "n3", contactId: "c5", day: -2, text: "Uses a clinic booking app. Show the integration." },
];

const activity: Activity[] = contacts.flatMap((contact) => [
  {
    id: `a-${contact.id}`,
    contactId: contact.id,
    day: contact.added,
    kind: "added" as const,
    text: `Added by ${contact.owner}`,
  },
  ...(contact.stage === "New"
    ? []
    : [
        {
          id: `a-${contact.id}-stage`,
          contactId: contact.id,
          day: Math.min(0, contact.added + 3),
          kind: "stage" as const,
          text: `Moved to ${contact.stage}`,
        },
      ]),
]);

const senders: Sender[] = [
  {
    channel: "WhatsApp",
    name: "Petal Studio",
    address: "+91 90000 22222",
    dailyLimit: 1000,
    paused: false,
  },
  {
    channel: "Email",
    name: "Petal Studio",
    address: "hello@petalstudio.example",
    dailyLimit: 5000,
    paused: false,
  },
  {
    channel: "SMS",
    name: "PETALS",
    address: "Sender ID, DLT approved",
    dailyLimit: 2000,
    paused: false,
  },
  {
    channel: "RCS",
    name: "Petal Studio",
    address: "Verified business agent",
    dailyLimit: 1000,
    paused: false,
  },
];

/** A fresh copy of all demo data. Reset calls this again. */
export function seed() {
  return structuredClone({
    today: 0,
    contacts,
    templates,
    workflows,
    messages,
    runs,
    notes,
    activity,
    senders,
  });
}

export type Data = ReturnType<typeof seed>;
