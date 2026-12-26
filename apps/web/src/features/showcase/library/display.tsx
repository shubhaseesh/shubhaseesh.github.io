"use client";

import { CircleAlert, Inbox, Info, RotateCw, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/shadcn/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { Button } from "@/components/shadcn/button";
import { Skeleton } from "@/components/shadcn/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/table";
import { cn } from "@/lib/cn";
import type { Channel } from "../../platform/model";
import { AppFrame, ChannelTag, ScreenHeader, Scroll, Segmented } from "../kit";

const states = ["Loaded", "Loading", "Empty", "Error"] as const;
type State = (typeof states)[number];

const campaigns: [string, Channel, number, number][] = [
  ["Diwali early access", "WhatsApp", 4210, 71],
  ["Monsoon sale", "SMS", 8900, 38],
  ["Quarterly letter", "Email", 3120, 44],
  ["New catalogue", "RCS", 1475, 63],
  ["Win back", "WhatsApp", 980, 57],
];

const questions = [
  [
    "Why four states for one table?",
    "People meet the loading, empty and error states too. Designing them together keeps the layout from jumping when one turns into another.",
  ],
  [
    "Why do loading rows match the real ones?",
    "The placeholder has the same height as the row that replaces it, so nothing below it moves.",
  ],
  [
    "When is a message a toast, and when an alert?",
    "A toast confirms something you just did. An alert stays, because it needs you to do something.",
  ],
] as const;

export default function Display() {
  const [state, setState] = useState<State>("Loaded");
  const retry = () => {
    setState("Loading");
    setTimeout(() => setState("Loaded"), 1100);
  };

  const send = () => {
    toast.promise(new Promise((done) => setTimeout(done, 1500)), {
      loading: "Sending to 980 people",
      success: "Sent to 980 people",
    });
  };

  return (
    <AppFrame name="Component library">
      <ScreenHeader
        title="Data and feedback"
        description="One table in all the states it can be in"
      >
        <Segmented label="Table state" value={state} options={states} onChange={setState} />
      </ScreenHeader>
      <Scroll className="p-5 @3xl/app:p-6">
        <div className="overflow-hidden rounded-lg border" aria-busy={state === "Loading"}>
          <Table>
            <TableHeader className="bg-subtle">
              <TableRow>
                <TableHead className="pl-4">Campaign</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead className="text-right">Sent</TableHead>
                <TableHead className="w-52 pr-4">Opened</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(state === "Loaded" || state === "Loading") &&
                campaigns.map(([name, channel, sent, opened]) => (
                  <TableRow key={name} className="h-12">
                    <TableCell className="pl-4 font-medium">
                      {state === "Loading" ? <Skeleton className="h-4 w-36" /> : name}
                    </TableCell>
                    <TableCell>
                      {state === "Loading" ? (
                        <Skeleton className="h-5 w-20 rounded-full" />
                      ) : (
                        <ChannelTag channel={channel} />
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {state === "Loading" ? (
                        <Skeleton className="ml-auto h-4 w-12" />
                      ) : (
                        sent.toLocaleString("en-IN")
                      )}
                    </TableCell>
                    <TableCell className="pr-4">
                      {state === "Loading" ? (
                        <Skeleton className="h-4" />
                      ) : (
                        <span className="flex items-center gap-3">
                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                            <span
                              className={cn("block h-full rounded-full bg-chart-1")}
                              style={{ width: `${opened}%` }}
                            />
                          </span>
                          <span className="w-9 text-right tabular-nums">{opened}%</span>
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              {(state === "Empty" || state === "Error") && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="h-60 text-center">
                    {state === "Empty" ? (
                      <Inbox aria-hidden className="mx-auto size-8 text-muted-foreground" />
                    ) : (
                      <CircleAlert aria-hidden className="mx-auto size-8 text-destructive" />
                    )}
                    <p className="mt-3 font-semibold">
                      {state === "Empty" ? "No campaigns yet" : "The campaigns did not load"}
                    </p>
                    <p className="mt-1 mb-4 text-muted-foreground">
                      {state === "Empty"
                        ? "Send your first one and its results show up here."
                        : "The connection dropped. Nothing was lost."}
                    </p>
                    <Button variant={state === "Empty" ? "default" : "outline"} onClick={retry}>
                      {state === "Error" && <RotateCw aria-hidden />}
                      {state === "Empty" ? "Create a campaign" : "Try again"}
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 @4xl/app:grid-cols-2">
          <div className="space-y-3">
            <Alert>
              <Info aria-hidden />
              <AlertTitle className="line-clamp-none">Sending pauses from 9 pm to 9 am</AlertTitle>
              <AlertDescription>Messages written at night go out in the morning.</AlertDescription>
            </Alert>
            <Alert className="border-chart-4/60 bg-chart-4/10">
              <TriangleAlert aria-hidden />
              <AlertTitle className="line-clamp-none">
                You have used 86% of today’s WhatsApp limit
              </AlertTitle>
              <AlertDescription>140 messages are left until midnight.</AlertDescription>
            </Alert>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="outline" onClick={send}>
                Toast with progress
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  toast("Campaign archived", {
                    action: { label: "Undo", onClick: () => toast.success("Brought back") },
                  })
                }
              >
                Toast with undo
              </Button>
            </div>
          </div>
          <Accordion type="single" collapsible defaultValue={questions[0][0]}>
            {questions.map(([question, answer]) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger>{question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Scroll>
    </AppFrame>
  );
}
