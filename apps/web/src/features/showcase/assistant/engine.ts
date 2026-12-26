import {
  type Channel,
  type Contact,
  channels,
  dayLabel,
  firstName,
  type Stage,
  shortMoney,
  stages,
} from "../../platform/model";
import type { Data } from "../../platform/seed";

/** Made-up models. They differ in speed, price and how much they say, which is what a picker must show. */
export const models = [
  {
    id: "quick",
    name: "Petal Quick",
    about: "Short answers, right away",
    speed: 5,
    depth: 2,
    price: 0.02,
    wait: 250,
    pace: 62,
    memory: "32K",
  },
  {
    id: "core",
    name: "Petal Core",
    about: "The everyday choice",
    speed: 4,
    depth: 3,
    price: 0.09,
    wait: 600,
    pace: 34,
    memory: "200K",
  },
  {
    id: "deep",
    name: "Petal Deep",
    about: "Thinks first, explains why",
    speed: 2,
    depth: 5,
    price: 0.6,
    wait: 1900,
    pace: 22,
    memory: "1M",
  },
  {
    id: "local",
    name: "Petal Local",
    about: "Runs on your own server",
    speed: 3,
    depth: 2,
    price: 0,
    wait: 900,
    pace: 16,
    memory: "16K",
  },
] as const;
export type Model = (typeof models)[number];
export type ModelId = Model["id"];
export const modelOf = (id: ModelId) => models.find((model) => model.id === id) ?? models[1];

export type Reply = {
  /** What was looked up, shown above the answer. */
  tool?: { name: string; detail: string };
  thinking?: string;
  text: string;
  people?: { id: string; why: string }[];
  split?: { stage: Stage; count: number; value: number }[];
  draft?: { contactId: string; channel: Channel; text: string };
  move?: { contactId: string; stage: Stage };
  next?: string[];
};

const sum = (list: Contact[]) => list.reduce((total, contact) => total + contact.value, 0);
const isOpen = (contact: Contact) => contact.stage !== "Won" && contact.stage !== "Lost";
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const findPerson = (prompt: string, contacts: Contact[]) => {
  const text = prompt.toLowerCase();
  return (
    contacts.find(({ name, company }) =>
      [name, company].some((item) => text.includes(item.toLowerCase())),
    ) ??
    contacts.find(({ name }) => new RegExp(`\\b${firstName(name).toLowerCase()}\\b`).test(text))
  );
};

/** Reads the sample records and writes an answer. There is no language model behind this. */
export function answer(prompt: string, data: Data, modelId: ModelId, records = true): Reply {
  const text = prompt.toLowerCase();
  const deep = modelId === "deep";
  const brief = modelId === "quick" || modelId === "local";
  const { contacts, activity, messages, today } = data;
  const open = contacts.filter(isOpen);
  const person = findPerson(prompt, contacts);
  const lastDay = (contact: Contact) =>
    Math.max(
      contact.added,
      ...activity.filter((item) => item.contactId === contact.id).map((item) => item.day),
      ...messages
        .filter((item) => item.contactId === contact.id && item.status !== "scheduled")
        .map((item) => item.day),
    );

  if (!records) {
    return {
      text: "I can’t see your records at the moment. Turn **CRM records** back on below the message box and I can look at deals, people and messages.",
      next: ["What can you help with?"],
    };
  }

  const stage = stages.find((item) => new RegExp(`\\bto ${item.toLowerCase()}\\b`).test(text));
  if (person && stage && /\b(move|mark|change|set|shift)\b/.test(text)) {
    return {
      tool: { name: "Found a deal", detail: `${person.company}, now in ${person.stage}` },
      text:
        person.stage === stage
          ? `${person.company} is already in **${stage}**, so there is nothing to change.`
          : `I can move **${person.company}** from ${person.stage} to **${stage}**. Workflows that listen to ${stage} will start, so please confirm.`,
      move: person.stage === stage ? undefined : { contactId: person.id, stage },
    };
  }

  if (/\b(draft|write|compose|reply|message to|follow[- ]?up (with|to))\b/.test(text)) {
    const to =
      person ??
      open.filter((item) => item.stage === "Proposal").sort((a, b) => b.value - a.value)[0] ??
      contacts[0];
    if (to) {
      const note = data.notes.find((item) => item.contactId === to.id)?.text;
      const opening =
        to.stage === "Proposal"
          ? `I wanted to check whether the proposal answers everything ${to.company} needs.`
          : to.stage === "Won"
            ? `I hope the first days with us are going well at ${to.company}.`
            : `Thanks for your interest. I think we can help ${to.company} reach customers faster.`;
      return {
        tool: {
          name: "Read one record",
          detail: `${to.name}, ${to.stage}${note ? ", 1 note" : ""}`,
        },
        thinking: deep
          ? `${to.name} prefers ${to.channel}, so the message should be short. ${note ? `The note says: ${note}` : "There are no notes to build on."} One clear question works better than two.`
          : undefined,
        text: brief
          ? `Here is a draft for ${firstName(to.name)}.`
          : `Here is a draft for **${to.name}** on ${to.channel}, the channel they prefer.${note ? ` I kept your note in mind: “${note}”` : ""}`,
        draft: {
          contactId: to.id,
          channel: to.channel,
          text: `Hi ${firstName(to.name)}, ${opening} Would a 15-minute call on Thursday help? I can work around your day.`,
        },
        next: [`Tell me about ${to.name}`],
      };
    }
  }

  if (/\b(attention|stuck|risk|quiet|cold|urgent|focus|priorit\w*|today)\b/.test(text)) {
    const list = open
      .map((contact) => ({ contact, idle: today - lastDay(contact) }))
      .filter(({ idle }) => idle >= 3)
      .sort((a, b) => b.contact.value * (b.idle + 1) - a.contact.value * (a.idle + 1))
      .slice(0, brief ? 3 : 4);
    const worth = sum(list.map(({ contact }) => contact));
    const first = list[0]?.contact;
    if (!first) {
      return {
        tool: {
          name: "Searched the pipeline",
          detail: `${plural(open.length, "open deal")} checked`,
        },
        text: "Nothing is slipping. Someone has been in touch on every open deal in the last two days.",
        next: ["Summarise the pipeline"],
      };
    }
    return {
      tool: {
        name: "Searched the pipeline",
        detail: `${plural(open.length, "open deal")} checked`,
      },
      thinking: deep
        ? "Value alone would only surface the largest deals. Multiplying value by days without contact also brings up the ones that are slipping."
        : undefined,
      text: brief
        ? list.length === 1
          ? `This one is worth **${shortMoney(worth)}**.`
          : `These ${list.length} are worth **${shortMoney(worth)}** together.`
        : `${list.length === 1 ? "This deal is" : `These ${list.length} deals are`} worth **${shortMoney(worth)}**${list.length === 1 ? "" : " together"}. I ranked them by value and by how long nobody has been in touch.${deep ? ` I would begin with **${first.company}**: at ${first.stage}, silence usually means someone else is deciding.` : ""}`,
      people: list.map(({ contact, idle }) => ({
        id: contact.id,
        why: `${plural(idle, "day")} without contact`,
      })),
      next: [`Draft a follow-up to ${first.name}`, "Summarise the pipeline"],
    };
  }

  if (
    /\b(pipeline|summar\w*|worth|total|forecast|how much|how many|stages?|revenue)\b/.test(text)
  ) {
    const split = stages.map((item) => {
      const list = contacts.filter((contact) => contact.stage === item);
      return { stage: item, count: list.length, value: sum(list) };
    });
    const won = contacts.filter((contact) => contact.stage === "Won");
    const largest = [...open].sort((a, b) => b.value - a.value)[0];
    return {
      tool: { name: "Added up the pipeline", detail: `${plural(contacts.length, "record")} read` },
      thinking: deep
        ? "I kept Won and Lost out of the open total. Counting them would make the pipeline look healthier than it is."
        : undefined,
      text: brief
        ? `**${shortMoney(sum(open))}** is open across ${plural(open.length, "deal")}. ${shortMoney(sum(won))} is won.`
        : `You have **${shortMoney(sum(open))}** open across ${plural(open.length, "deal")}, and **${shortMoney(sum(won))}** already won.${largest ? ` The largest open deal is ${largest.company} at ${shortMoney(largest.value)}${deep ? `, which is ${Math.round((largest.value / sum(open)) * 100)}% of the total. Losing it would hurt, so I would not count on it alone` : ""}.` : ""}`,
      split,
      next: ["Which deals need attention?", "Which channel gets the most replies?"],
    };
  }

  if (/\b(channel|whatsapp|email|sms|rcs|replies|respond)\b/.test(text) && !person) {
    const rows = channels
      .map((channel) => {
        const list = messages.filter(
          (item) => item.channel === channel && item.status !== "scheduled",
        );
        return {
          channel,
          sent: list.filter((item) => item.from === "us").length,
          back: list.filter((item) => item.from === "them").length,
        };
      })
      .sort((a, b) => b.back - a.back);
    const best = rows[0];
    return {
      tool: { name: "Counted messages", detail: `${plural(messages.length, "message")} read` },
      thinking: deep
        ? "The sample is small, so I should give counts and not pretend that a percentage means much."
        : undefined,
      text: `**${best?.channel}** brings the most replies: ${best?.back} back from ${best?.sent} sent. ${rows
        .slice(1)
        .map((row) => `${row.channel} has ${row.back} from ${row.sent}`)
        .join(", ")}.${brief ? "" : " These are small numbers, so treat them as a hint."}`,
      next: ["Which deals need attention?"],
    };
  }

  if (person) {
    const note = data.notes.find((item) => item.contactId === person.id)?.text;
    return {
      tool: { name: "Read one record", detail: `${person.name}, ${person.company}` },
      text: `**${person.name}** runs ${person.company} in ${person.city}. The deal is worth **${shortMoney(person.value)}** and sits in ${person.stage}. ${firstName(person.owner)} looks after it, and the last contact was ${dayLabel(lastDay(person), today).toLowerCase()}.${note && !brief ? ` There is a note: “${note}”` : ""}`,
      people: [{ id: person.id, why: `Prefers ${person.channel}` }],
      next: [`Draft a follow-up to ${person.name}`, `Move ${person.name} to Qualified`],
    };
  }

  return {
    text: "I work with the records in this demo. I can find deals that need attention, add up the pipeline, tell you about a person, draft a message or move a deal for you.",
    next: [
      "Which deals need attention?",
      "Draft a follow-up to Karthik Gowda",
      "Move Asha Rao to Contacted",
    ],
  };
}

/** Hands out an answer word by word at the model's pace. Returns a function that stops it. */
export function speak(
  text: string,
  model: Model,
  onText: (shown: string, first: boolean) => void,
  onEnd: () => void,
) {
  const words = text.split(/(?<=\s)/);
  let shown = 0;
  let ticker: ReturnType<typeof setInterval> | undefined;
  const start = setTimeout(() => {
    ticker = setInterval(() => {
      shown += 1;
      onText(words.slice(0, shown).join(""), shown === 1);
      if (shown >= words.length) {
        clearInterval(ticker);
        onEnd();
      }
    }, 1000 / model.pace);
  }, model.wait);
  return () => {
    clearTimeout(start);
    clearInterval(ticker);
  };
}

/** A rough price in paise, from the number of words. */
export const priceOf = (text: string, model: Model) => text.split(/\s+/).length * 1.4 * model.price;
