"use client";

import { BatteryFull, ChevronLeft, Plus, Signal, Trash2, Wifi } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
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
  fill,
  smsParts,
  type Template,
  variables,
} from "../../platform/model";
import { ChannelIcon } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { AppFrame, Petal, ScreenHeader, Segmented } from "../kit";

export default function MessageComposer() {
  const templates = usePlatform((state) => state.templates);
  const contacts = usePlatform((state) => state.contacts);
  const update = usePlatform((state) => state.updateTemplate);
  const add = usePlatform((state) => state.addTemplate);
  const remove = usePlatform((state) => state.removeTemplate);
  const [id, setId] = useState("t2");
  const [channel, setChannel] = useState<Channel>("WhatsApp");
  const [person, setPerson] = useState("c10");
  const area = useRef<HTMLTextAreaElement>(null);
  const template = templates.find((item) => item.id === id) ?? templates[0];
  const contact = contacts.find((item) => item.id === person) ?? contacts[0];
  if (!template) return null;

  const set = (patch: Partial<Omit<Template, "id">>) => update(template.id, patch);
  const body = fill(template.body, contact);
  const sms = smsParts(body);
  const unknown = [...template.body.matchAll(/\{\{\s*(\w+)\s*\}\}/g)]
    .map((match) => match[1] ?? "")
    .filter((name) => !variables.some((item) => item === name));

  /** Puts a variable where the cursor is, then puts the cursor after it. */
  const insert = (name: string) => {
    const field = area.current;
    const token = `{{${name}}}`;
    const from = field?.selectionStart ?? template.body.length;
    const to = field?.selectionEnd ?? from;
    set({ body: template.body.slice(0, from) + token + template.body.slice(to) });
    requestAnimationFrame(() => {
      field?.focus({ preventScroll: true });
      field?.setSelectionRange(from + token.length, from + token.length);
    });
  };

  return (
    <AppFrame name="Messages">
      <ScreenHeader title="Message composer" description="Changes are used by workflows right away">
        <Select value={template.id} onValueChange={setId}>
          <SelectTrigger aria-label="Template" className="w-36 @3xl/app:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {templates.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={() => setId(add())}>
          <Plus aria-hidden />
          New
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Delete this template"
          onClick={() => remove(template.id)}
        >
          <Trash2 aria-hidden />
        </Button>
      </ScreenHeader>
      <div className="relative grid min-h-0 flex-1 grid-cols-1 @max-4xl/app:auto-rows-max @4xl/app:grid-cols-[minmax(0,1fr)_24rem] @max-4xl/app:overflow-y-auto">
        <div className="space-y-5 p-5 @4xl/app:overflow-y-auto @4xl/app:p-6">
          <div className="grid gap-5 @2xl/app:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="template-name">Name</Label>
              <Input
                id="template-name"
                value={template.name}
                onChange={(event) => set({ name: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-subject">Subject, for email</Label>
              <Input
                id="template-subject"
                value={template.subject}
                onChange={(event) => set({ subject: event.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="template-body">Message</Label>
            <Textarea
              ref={area}
              id="template-body"
              value={template.body}
              aria-invalid={unknown.length > 0}
              onChange={(event) => set({ body: event.target.value })}
              className="min-h-36 text-base leading-relaxed"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground">Insert</span>
              {variables.map((name) => (
                <Button key={name} variant="secondary" size="sm" onClick={() => insert(name)}>
                  {name.replace("_", " ")}
                </Button>
              ))}
            </div>
            {unknown.length > 0 && (
              <p className="text-destructive">
                {`{{${unknown[0]}}}`} is not a field on the contact, so it would be sent as it is.
              </p>
            )}
          </div>
          <fieldset className="space-y-2">
            <legend className="font-medium">Quick replies</legend>
            {template.buttons.map((button, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the text is the value being edited
              <div key={index} className="flex gap-2">
                <Input
                  aria-label={`Quick reply ${index + 1}`}
                  maxLength={20}
                  value={button}
                  onChange={(event) =>
                    set({
                      buttons: template.buttons.map((item, at) =>
                        at === index ? event.target.value : item,
                      ),
                    })
                  }
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove quick reply ${index + 1}`}
                  onClick={() => set({ buttons: template.buttons.filter((_, at) => at !== index) })}
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
            ))}
            {template.buttons.length < 3 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => set({ buttons: [...template.buttons, "New reply"] })}
              >
                <Plus aria-hidden />
                Add a reply
              </Button>
            )}
          </fieldset>
          <p aria-live="polite" className="rounded-lg bg-subtle p-3 text-muted-foreground">
            {channel === "SMS" &&
              `${sms.length} characters, billed as ${sms.parts} ${sms.parts === 1 ? "part" : "parts"}. ${sms.plain ? "Quick replies are left out." : "An emoji or a non-Latin letter cuts each part from 160 characters to 70."}`}
            {channel === "WhatsApp" &&
              "Outside a 24-hour chat, WhatsApp must approve the template first."}
            {channel === "Email" &&
              "The only channel with a subject. Quick replies become one button."}
            {channel === "RCS" && "Phones without RCS get the SMS version instead."}
          </p>
        </div>

        <div className="flex flex-col items-center gap-4 bg-subtle p-4 @4xl/app:overflow-hidden @4xl/app:border-l">
          <Segmented
            label="Preview channel"
            value={channel}
            options={channels}
            onChange={setChannel}
          >
            {(item) => (
              <>
                <ChannelIcon channel={item} />
                <span className={cn(item !== channel && "sr-only")}>{item}</span>
              </>
            )}
          </Segmented>
          <Phone channel={channel} template={template} body={body} contact={contact} />
          <Select value={contact?.id} onValueChange={setPerson}>
            <SelectTrigger aria-label="Preview as" className="w-60 bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {contacts.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  As {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </AppFrame>
  );
}

const looks: Record<Channel, { bar: string; wall: string; bubble: string }> = {
  WhatsApp: { bar: "bg-[#0b5c4b] text-white", wall: "bg-[#efe7dd]", bubble: "bg-white" },
  Email: { bar: "bg-white border-b border-black/10", wall: "bg-white", bubble: "" },
  SMS: { bar: "bg-[#f4f4f6]", wall: "bg-white", bubble: "bg-[#e9e9ec]" },
  RCS: { bar: "bg-[#eef2fb]", wall: "bg-white", bubble: "bg-[#e4ebfa]" },
};

/** A phone is always light here, because that is what most recipients see. */
function Phone({
  channel,
  template,
  body,
  contact,
}: {
  channel: Channel;
  template: Template;
  body: string;
  contact?: Contact;
}) {
  const look = looks[channel];
  const buttons = template.buttons.filter(Boolean);
  return (
    <div className="flex min-h-96 w-64 flex-1 flex-col overflow-hidden rounded-[2.25rem] border-[7px] border-[#1c1026] bg-white text-[#1d1b20] shadow-xl">
      <div className={cn("shrink-0", look.bar)}>
        <div aria-hidden className="flex items-center gap-1 px-5 pt-2 font-semibold text-[0.7rem]">
          <span className="flex-1">9:41</span>
          <Signal className="size-3" />
          <Wifi className="size-3" />
          <BatteryFull className="size-3.5" />
        </div>
        <div className="flex items-center gap-2 px-3 py-2">
          <ChevronLeft aria-hidden className="size-4" />
          <Petal className="size-7" />
          <span className="font-semibold leading-tight">
            {channel === "SMS" ? "PETALS" : "Petal Studio"}
            {channel === "RCS" && (
              <span className="block font-normal text-xs">Verified business</span>
            )}
          </span>
        </div>
      </div>
      <div className={cn("min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3", look.wall)}>
        {channel === "Email" ? (
          <>
            <p className="font-semibold text-base leading-snug">
              {fill(template.subject, contact)}
            </p>
            <p className="text-[#5f5b66] text-xs">to {contact?.email}</p>
            <p className="whitespace-pre-line pt-3 leading-relaxed">{body}</p>
            {buttons[0] && (
              <p className="mt-3 w-fit rounded-md bg-[#3a1a5c] px-4 py-2 font-semibold text-white">
                {buttons[0]}
              </p>
            )}
          </>
        ) : (
          <>
            <p
              className={cn(
                "whitespace-pre-line rounded-xl rounded-tl-sm px-3 py-2 shadow-xs",
                look.bubble,
              )}
            >
              {body}
              {channel === "WhatsApp" && (
                <span className="mt-1 block text-right text-[#5f5b66] text-[0.65rem]">9:41 am</span>
              )}
            </p>
            {channel !== "SMS" &&
              buttons.map((button, index) => (
                <p
                  // biome-ignore lint/suspicious/noArrayIndexKey: two replies may read the same while being edited
                  key={index}
                  className={cn(
                    "py-2 text-center font-semibold",
                    channel === "WhatsApp"
                      ? "rounded-lg bg-white text-[#0b5c4b] shadow-xs"
                      : "rounded-full border border-[#9db4e6] text-[#1f4fa8]",
                  )}
                >
                  {button}
                </p>
              ))}
          </>
        )}
      </div>
    </div>
  );
}
