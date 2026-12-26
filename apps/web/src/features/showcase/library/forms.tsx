"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  CalendarDays,
  CircleAlert,
  CircleCheck,
  Megaphone,
  PartyPopper,
  Repeat,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { Button } from "@/components/shadcn/button";
import { Calendar } from "@/components/shadcn/calendar";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Slider } from "@/components/shadcn/slider";
import { Textarea } from "@/components/shadcn/textarea";
import { cn } from "@/lib/cn";
import { AppFrame, ScreenHeader, Scroll } from "../kit";

const schema = z.object({
  name: z.string().trim().min(3, "Give the campaign a name of at least 3 letters."),
  goal: z.enum(["launch", "offer", "return"], { error: "Choose what the campaign is for." }),
  audience: z.string().min(1, "Choose who should get it."),
  date: z.date({ error: "Pick a day to send it." }),
  budget: z.number(),
  message: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters.")
    .max(240, "Keep it under 240 characters."),
  consent: z.literal(true, { error: "Confirm that these people agreed to hear from you." }),
});
type CampaignInput = z.input<typeof schema>;

const goals = [
  { value: "launch", label: "Announce", text: "Something new", icon: Megaphone },
  { value: "offer", label: "Celebrate", text: "A festival offer", icon: PartyPopper },
  { value: "return", label: "Win back", text: "Quiet customers", icon: Repeat },
];

export default function Forms() {
  const [sent, setSent] = useState<CampaignInput | null>(null);
  const [picking, setPicking] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<CampaignInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", audience: "", budget: 25, message: "" },
  });
  const message = watch("message") ?? "";
  const problems = Object.keys(errors).length;

  return (
    <AppFrame name="Component library">
      <ScreenHeader title="Forms" description="A campaign form with every kind of field" />
      <Scroll>
        <form
          noValidate
          onSubmit={handleSubmit(async (values) => {
            await new Promise((done) => setTimeout(done, 900));
            setSent(values);
          })}
          className="mx-auto grid max-w-4xl grid-cols-1 gap-x-8 gap-y-5 p-5 @3xl/app:grid-cols-2 @3xl/app:p-7"
        >
          <div aria-live="polite" className="@3xl/app:col-span-2 empty:hidden">
            {submitCount > 0 && problems > 0 && (
              <Alert variant="destructive">
                <CircleAlert aria-hidden />
                <AlertTitle>
                  {problems === 1 ? "One field needs" : `${problems} fields need`} your attention
                </AlertTitle>
                <AlertDescription>Each one says what to change.</AlertDescription>
              </Alert>
            )}
            {sent && problems === 0 && (
              <Alert>
                <CircleCheck aria-hidden />
                <AlertTitle>{sent.name} is scheduled</AlertTitle>
                <AlertDescription>
                  It goes to {sent.audience.toLowerCase()} on {format(sent.date, "d MMMM")}.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <Field id="form-name" label="Campaign name" error={errors.name?.message}>
            <Input
              id="form-name"
              placeholder="Diwali early access"
              aria-invalid={Boolean(errors.name)}
              aria-describedby="form-name-error"
              {...register("name")}
            />
          </Field>

          <Field id="form-audience" label="Audience" error={errors.audience?.message}>
            <Controller
              control={control}
              name="audience"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="form-audience"
                    ref={field.ref}
                    aria-invalid={Boolean(errors.audience)}
                    aria-describedby="form-audience-error"
                    className="w-full"
                  >
                    <SelectValue placeholder="Who should get it?" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Everyone", "Hot leads", "Customers", "Quiet for 30 days"].map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>

          <div className="@3xl/app:col-span-2">
            <Field id="form-goal" label="Goal" error={errors.goal?.message}>
              <Controller
                control={control}
                name="goal"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    aria-label="Goal"
                    className="grid gap-3 @2xl/app:grid-cols-3"
                  >
                    {goals.map(({ value, label, text, icon: Icon }) => (
                      <Label
                        key={value}
                        className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 font-normal transition-colors hover:bg-accent has-data-[state=checked]:border-ring has-data-[state=checked]:bg-accent"
                      >
                        <Icon aria-hidden className="mt-0.5 size-5 text-muted-foreground" />
                        <span className="flex-1 leading-normal">
                          <span className="block font-semibold">{label}</span>
                          <span className="block text-muted-foreground">{text}</span>
                        </span>
                        <RadioGroupItem value={value} />
                      </Label>
                    ))}
                  </RadioGroup>
                )}
              />
            </Field>
          </div>

          <Field id="form-date" label="Send on" error={errors.date?.message}>
            <Controller
              control={control}
              name="date"
              render={({ field }) => (
                <Popover open={picking} onOpenChange={setPicking}>
                  <PopoverTrigger asChild>
                    <Button
                      id="form-date"
                      ref={field.ref}
                      type="button"
                      variant="outline"
                      aria-invalid={Boolean(errors.date)}
                      aria-describedby="form-date-error"
                      className={cn(
                        "w-full justify-start border-input font-normal",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      <CalendarDays aria-hidden />
                      {field.value ? format(field.value, "EEEE, d MMMM") : "Pick a day"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      disabled={{ before: new Date() }}
                      onSelect={(date) => {
                        field.onChange(date);
                        setPicking(false);
                      }}
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
          </Field>

          <Controller
            control={control}
            name="budget"
            render={({ field }) => (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label>Budget</Label>
                  <span className="font-medium tabular-nums">₹{field.value},000</span>
                </div>
                <Slider
                  aria-label="Budget in thousands of rupees"
                  min={5}
                  max={100}
                  step={5}
                  value={[field.value]}
                  onValueChange={([next]) => field.onChange(next)}
                />
              </div>
            )}
          />

          <div className="@3xl/app:col-span-2">
            <Field id="form-message" label="Message" error={errors.message?.message}>
              <Textarea
                id="form-message"
                placeholder="Hi {{first_name}}, our festival collection opens tomorrow."
                aria-invalid={Boolean(errors.message)}
                aria-describedby="form-message-error"
                className="min-h-20"
                {...register("message")}
              />
            </Field>
            <p
              className={cn(
                "mt-1 text-right text-muted-foreground text-xs tabular-nums",
                message.length > 240 && "text-destructive",
              )}
            >
              {message.length} of 240
            </p>
          </div>

          <div className="@3xl/app:col-span-2">
            <Controller
              control={control}
              name="consent"
              render={({ field }) => (
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="form-consent"
                    ref={field.ref}
                    checked={field.value === true}
                    onCheckedChange={(on) => field.onChange(on === true)}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby="form-consent-error"
                    className="mt-0.5"
                  />
                  <Label htmlFor="form-consent" className="leading-normal">
                    These people agreed to hear from us
                  </Label>
                </div>
              )}
            />
            <Problem id="form-consent">{errors.consent?.message}</Problem>
          </div>

          <div className="flex gap-2 @3xl/app:col-span-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Scheduling" : "Schedule campaign"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                reset();
                setSent(null);
              }}
            >
              Clear
            </Button>
          </div>
        </form>
      </Scroll>
    </AppFrame>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      <Problem id={id}>{error}</Problem>
    </div>
  );
}

function Problem({ id, children }: { id: string; children?: string }) {
  return (
    <p id={`${id}-error`} className="mt-1.5 text-destructive empty:hidden">
      {children}
    </p>
  );
}
