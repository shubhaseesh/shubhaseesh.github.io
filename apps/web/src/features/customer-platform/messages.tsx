import { type Dispatch, type ReactNode, useState } from "react";
import { type Action, type Channel, channels, type State, smsParts } from "./data";
import { Select } from "./fields";

export function Messages({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) {
  const [channel, setChannel] = useState<Channel>("WhatsApp");
  const customer = state.customers.find((item) => item.channel === channel) ?? state.customers[0];
  const name = customer?.name.split(" ")[0] || "there";
  const text = state.template.replaceAll("{name}", name);
  const sms = smsParts(text);

  const notes: Record<Channel, string> = {
    WhatsApp: "Businesses can start a chat only with a message template approved in advance.",
    Email: "The only channel here with a subject line, so it needs its own preview.",
    SMS: `${sms.length} characters, sent as ${sms.parts} ${sms.parts === 1 ? "part" : "parts"}. Try adding an emoji.`,
    RCS: "Can carry reply buttons, on phones that support it.",
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        <div>
          <p className="mb-1 font-semibold">Channel</p>
          <Select label="Channel" value={channel} options={channels} onChange={setChannel} />
        </div>
        <label className="block">
          <span className="mb-1 block font-semibold">Message</span>
          <textarea
            className="field w-full py-2"
            rows={5}
            maxLength={500}
            value={state.template}
            onChange={(event) => dispatch({ type: "template", text: event.target.value })}
          />
          <span className="text-muted">{"{name} becomes the customer's first name."}</span>
        </label>
      </div>

      <div className="rounded-md bg-haze p-5">
        <h3 className="mb-3 font-bold text-xl">Preview on {channel}</h3>
        <Preview channel={channel}>{text || "Write a message to see it here."}</Preview>
        <p className="mt-4 text-muted">{notes[channel]}</p>
      </div>
    </div>
  );
}

function Preview({ channel, children }: { channel: Channel; children: ReactNode }) {
  const body = <p className="whitespace-pre-wrap break-words">{children}</p>;
  if (channel === "Email") {
    return (
      <div className="border-2 border-ink bg-ground p-4">
        <p className="mb-3 border-line border-b pb-3 font-semibold">Subject: A quick call?</p>
        {body}
      </div>
    );
  }
  return (
    <div className="max-w-sm">
      <div className="rounded-2xl rounded-bl-none bg-ink p-4 text-ground">{body}</div>
      {channel === "RCS" && (
        <p className="mt-2 flex gap-2 *:rounded-full *:border-2 *:border-ink *:px-4 *:py-1">
          <span>Yes, call me</span>
          <span>Not now</span>
        </p>
      )}
    </div>
  );
}
