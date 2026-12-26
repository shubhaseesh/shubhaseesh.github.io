"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  CircleCheck,
  FileSpreadsheet,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/shadcn/button";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/table";
import { cn } from "@/lib/cn";
import { owners } from "../../platform/model";
import { usePlatform } from "../../platform/store";
import { AppFrame, ScreenHeader, Scroll } from "../kit";

const fields = ["Name", "Company", "Email", "City", "Deal value", "Skip"] as const;
type Target = (typeof fields)[number];
const headers = ["Full name", "Organisation", "E-mail", "Town", "Amount", "Fax"];
const guess: Target[] = ["Name", "Company", "Email", "City", "Deal value", "Skip"];

const file = [
  ["Arjun Pillai", "Malabar Spices", "arjun@malabarspices.example", "Kozhikode", "95000", ""],
  ["Sana Sheikh", "Deccan Prints", "sana@deccanprints", "Hyderabad", "140000", ""],
  ["Mohan Lal", "Shimla Orchards", "mohan@shimlaorchards.example", "Shimla", "60000", "n/a"],
  ["Ishita Sen", "Ganga Book House", "ishita@gangabooks.example", "Kolkata", "one lakh", ""],
  ["Tenzin Dolma", "Leh Homestays", "tenzin@lehhomestays.example", "Leh", "185000", ""],
];
const steps = ["Match columns", "Check rows", "Done"];

/** Says what is wrong with a value, or nothing if it is fine. */
const problem = (target: Target | undefined, value: string) => {
  if (target === "Email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))
    return "Needs a full address";
  if (target === "Deal value" && !/^\d+$/.test(value)) return "Use digits only";
  if (target === "Name" && !value.trim()) return "Needs a name";
  return null;
};

export default function ImportContacts() {
  const add = usePlatform((state) => state.addContact);
  const [step, setStep] = useState(0);
  const [mapping, setMapping] = useState(guess);
  const [rows, setRows] = useState(file);
  const [skipBad, setSkipBad] = useState(false);
  const [imported, setImported] = useState(0);

  const twice = fields.find(
    (field) => field !== "Skip" && mapping.filter((item) => item === field).length > 1,
  );
  const blocked = twice
    ? `Two columns go to ${twice}. Change one of them.`
    : mapping.includes("Name")
      ? null
      : "One column has to be the name.";
  const isBad = (row: string[]) => row.some((value, index) => problem(mapping[index], value));
  const bad = rows.filter(isBad).length;

  const finish = () => {
    const good = rows.filter((row) => !isBad(row));
    const read = (row: string[], field: Target) => row[mapping.indexOf(field)] ?? "";
    for (const row of good) {
      add({
        name: read(row, "Name"),
        company: read(row, "Company") || "Unknown company",
        email: read(row, "Email"),
        city: read(row, "City"),
        value: Number(read(row, "Deal value")) || 0,
        phone: "",
        stage: "New",
        owner: owners[0],
        channel: "WhatsApp",
      });
    }
    setImported(good.length);
    setStep(2);
  };

  const restart = () => {
    setStep(0);
    setMapping(guess);
    setRows(file);
    setSkipBad(false);
  };

  return (
    <AppFrame name="Messages">
      <ScreenHeader title="Import contacts" description="exhibition-leads.csv, 5 rows">
        <ol className="flex items-center gap-2">
          {steps.map((name, index) => (
            <li
              key={name}
              aria-current={index === step ? "step" : undefined}
              className={cn(
                "flex items-center gap-2",
                index === step ? "font-semibold" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full border text-xs",
                  index <= step && "border-primary bg-primary text-primary-foreground",
                )}
              >
                {index < step ? <Check aria-label="Finished" className="size-3.5" /> : index + 1}
              </span>
              <span className="@max-3xl/app:sr-only">{name}</span>
              {index < 2 && <span aria-hidden className="h-px w-5 bg-input" />}
            </li>
          ))}
        </ol>
      </ScreenHeader>

      <Scroll>
        {step === 0 && (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">In your file</TableHead>
                <TableHead className="@max-2xl/app:hidden">First row</TableHead>
                <TableHead className="w-36 pr-5 @2xl/app:w-56">Goes to</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {headers.map((header, index) => (
                <TableRow key={header} className="h-14">
                  <TableCell className="pl-5 font-medium">
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet aria-hidden className="size-4 text-muted-foreground" />
                      {header}
                    </span>
                    <span className="block max-w-36 truncate pl-6 font-normal text-muted-foreground @2xl/app:hidden">
                      {file[0]?.[index] || "Empty"}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground @max-2xl/app:hidden">
                    {file[0]?.[index] || "Empty"}
                  </TableCell>
                  <TableCell className="pr-5">
                    <Select
                      value={mapping[index]}
                      onValueChange={(next) =>
                        setMapping(
                          mapping.map((item, at) => (at === index ? (next as Target) : item)),
                        )
                      }
                    >
                      <SelectTrigger
                        aria-label={`${header} goes to`}
                        aria-invalid={mapping[index] === twice}
                        className="w-full"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fields.map((field) => (
                          <SelectItem key={field} value={field}>
                            {field === "Skip" ? "Leave it out" : field}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {step === 1 && (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10 pl-5">
                  <span className="sr-only">Status</span>
                </TableHead>
                {mapping.map(
                  (field, index) =>
                    field !== "Skip" && <TableHead key={headers[index]}>{field}</TableHead>,
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, rowIndex) => (
                <TableRow
                  key={file[rowIndex]?.[0]}
                  className={cn(
                    "h-16",
                    isBad(row) && (skipBad ? "opacity-45" : "bg-destructive/6"),
                  )}
                >
                  <TableCell className="pl-5">
                    {isBad(row) ? (
                      <CircleAlert aria-label="Needs a fix" className="size-4 text-destructive" />
                    ) : (
                      <CircleCheck aria-label="Ready" className="size-4 text-stage-won" />
                    )}
                  </TableCell>
                  {row.map((value, index) => {
                    const field = mapping[index];
                    if (field === "Skip") return null;
                    const wrong = problem(field, value);
                    const wasWrong = problem(field, file[rowIndex]?.[index] ?? "");
                    return (
                      <TableCell key={headers[index]}>
                        {wasWrong ? (
                          <span className="block w-52">
                            <Input
                              aria-label={`${field} for ${row[0]}`}
                              aria-invalid={Boolean(wrong)}
                              value={value}
                              className="h-8"
                              onChange={(event) =>
                                setRows(
                                  rows.map((item, at) =>
                                    at === rowIndex
                                      ? item.map((cell, col) =>
                                          col === index ? event.target.value : cell,
                                        )
                                      : item,
                                  ),
                                )
                              }
                            />
                            {wrong && (
                              <span className="mt-1 block text-destructive text-xs">{wrong}</span>
                            )}
                          </span>
                        ) : (
                          value
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {step === 2 && (
          <div className="grid h-full place-items-center p-8 text-center">
            <div>
              <CircleCheck aria-hidden className="mx-auto size-12 text-stage-won" />
              <h4 className="mt-4 font-semibold text-2xl">
                {imported} {imported === 1 ? "contact is" : "contacts are"} in the CRM
              </h4>
              <p className="mt-1 text-muted-foreground">They are at the top of the New stage.</p>
              <div className="mt-5 flex justify-center gap-2">
                <Button onClick={() => document.getElementById("crm")?.scrollIntoView()}>
                  See them on the board
                </Button>
                <Button variant="outline" onClick={restart}>
                  Start again
                </Button>
              </div>
            </div>
          </div>
        )}
      </Scroll>

      {step < 2 && (
        <footer className="flex flex-wrap items-center gap-3 border-t px-5 py-3">
          <p aria-live="polite" className="min-w-40 flex-1">
            {step === 0 &&
              (blocked ?? "We matched the columns by their names. Change any that look wrong.")}
            {step === 1 &&
              (bad ? `${bad} of ${rows.length} rows need a fix.` : "Every row is ready.")}
          </p>
          {step === 1 && bad > 0 && (
            <span className="flex items-center gap-2">
              <Checkbox
                id="skip-bad"
                checked={skipBad}
                onCheckedChange={(on) => setSkipBad(on === true)}
              />
              <Label htmlFor="skip-bad">Leave them out</Label>
            </span>
          )}
          {step === 1 && (
            <Button variant="outline" onClick={() => setStep(0)}>
              <ArrowLeft aria-hidden />
              Back
            </Button>
          )}
          {step === 0 ? (
            <Button disabled={Boolean(blocked)} onClick={() => setStep(1)}>
              Check rows
              <ArrowRight aria-hidden />
            </Button>
          ) : (
            <Button disabled={bad > 0 && !skipBad} onClick={finish}>
              Import {rows.length - bad} contacts
            </Button>
          )}
        </footer>
      )}
    </AppFrame>
  );
}
