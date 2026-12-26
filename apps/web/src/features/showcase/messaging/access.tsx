"use client";

import { Lock, UserPlus } from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { AppFrame, Person, ScreenHeader, Scroll } from "../kit";

const roles = ["Admin", "Manager", "Agent", "Viewer"] as const;
type Role = (typeof roles)[number];

/** `needs` is switched on along with a permission, and switching it off takes the permission away. */
const groups = [
  {
    name: "Contacts",
    items: [
      { id: "see", label: "See contacts" },
      { id: "edit", label: "Edit contacts", needs: "see" },
      { id: "export", label: "Export to a file", needs: "see" },
    ],
  },
  {
    name: "Messages",
    items: [
      { id: "reply", label: "Reply in the inbox", needs: "see" },
      { id: "campaign", label: "Send campaigns", needs: "reply" },
    ],
  },
  {
    name: "Workflows",
    items: [
      { id: "view-flows", label: "See workflows" },
      { id: "edit-flows", label: "Change workflows", needs: "view-flows" },
    ],
  },
];
type Item = { id: string; label: string; needs?: string };
const items: Item[] = groups.flatMap((group) => group.items);

const start: Record<Role, string[]> = {
  Admin: items.map((item) => item.id),
  Manager: ["see", "edit", "reply", "campaign", "view-flows"],
  Agent: ["see", "edit", "reply"],
  Viewer: ["see", "view-flows"],
};

type Member = { name: string; email: string; role: Role; pending?: boolean };
const team: Member[] = [
  { name: "Aditi Sharma", email: "aditi@petalstudio.example", role: "Admin" },
  { name: "Kabir Mehta", email: "kabir@petalstudio.example", role: "Manager" },
  { name: "Nisha Thomas", email: "nisha@petalstudio.example", role: "Agent" },
  { name: "Dev Anand Rao", email: "dev@petalstudio.example", role: "Viewer" },
];

const withNeeds = (id: string): string[] => {
  const needs = items.find((item) => item.id === id)?.needs;
  return needs ? [id, ...withNeeds(needs)] : [id];
};
const withDependents = (id: string): string[] => [
  id,
  ...items.filter((item) => item.needs === id).flatMap((item) => withDependents(item.id)),
];

export default function Access() {
  const [members, setMembers] = useState(team);
  const [rights, setRights] = useState(start);
  const [inviting, setInviting] = useState(false);

  const toggle = (role: Role, id: string, on: boolean) => {
    const before = rights[role];
    const touched = on ? withNeeds(id) : withDependents(id);
    const after = on
      ? [...new Set([...before, ...touched])]
      : before.filter((item) => !touched.includes(item));
    setRights({ ...rights, [role]: after });
    const also = touched
      .filter((item) => item !== id && before.includes(item) !== after.includes(item))
      .map((item) => items.find((entry) => entry.id === item)?.label.toLowerCase());
    if (also.length) {
      toast(`${role}: ${also.join(" and ")} also turned ${on ? "on" : "off"}`, {
        description: on
          ? "It is needed for what you allowed."
          : "It cannot work without what you took away.",
      });
    }
  };

  return (
    <AppFrame name="Settings">
      <ScreenHeader
        title="Team access"
        description={`${members.length} people, ${roles.length} roles`}
      >
        <Popover open={inviting} onOpenChange={setInviting}>
          <PopoverTrigger asChild>
            <Button>
              <UserPlus aria-hidden />
              Invite
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                const email = String(new FormData(event.currentTarget).get("email"));
                const name = (email.split("@")[0] ?? "")
                  .split(/[._-]/)
                  .filter(Boolean)
                  .map((part) => part[0]?.toUpperCase() + part.slice(1))
                  .join(" ");
                setMembers([
                  ...members.filter((member) => member.email !== email),
                  { name, email, role: "Agent", pending: true },
                ]);
                setInviting(false);
                toast.success(`Invited ${email} as an agent`);
              }}
            >
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                name="email"
                type="email"
                required
                placeholder="name@petalstudio.example"
              />
              <Button type="submit" className="w-full">
                Send invite
              </Button>
            </form>
          </PopoverContent>
        </Popover>
      </ScreenHeader>
      <Scroll>
        <div className="grid min-h-full grid-cols-1 content-start @5xl/app:content-stretch @5xl/app:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section className="border-b p-5 @5xl/app:border-r @5xl/app:border-b-0">
            <h4 className="font-semibold text-base">People</h4>
            <ul className="mt-2 divide-y">
              {members.map((member, index) => (
                <li key={member.email} className="flex items-center gap-3 py-3">
                  <Person name={member.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-medium">
                      <span className="truncate">{member.name}</span>
                      {member.pending && <Badge variant="secondary">Invited</Badge>}
                    </p>
                    <p className="truncate text-muted-foreground">{member.email}</p>
                  </div>
                  <Select
                    value={member.role}
                    disabled={index === 0}
                    onValueChange={(role) =>
                      setMembers(
                        members.map((item) =>
                          item.email === member.email ? { ...item, role: role as Role } : item,
                        ),
                      )
                    }
                  >
                    <SelectTrigger size="sm" aria-label={`Role of ${member.name}`} className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-muted-foreground">
              The owner always stays an admin, so nobody can lock the team out.
            </p>
          </section>
          <section className="overflow-x-auto overscroll-x-contain p-5">
            <h4 className="font-semibold text-base">What each role may do</h4>
            <table className="mt-3 w-full min-w-[30rem]">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="py-2 text-left font-medium text-muted-foreground">
                    Permission
                  </th>
                  {roles.map((role) => (
                    <th key={role} scope="col" className="w-20 py-2 text-center">
                      <span className="block font-semibold">{role}</span>
                      <span className="block font-normal text-muted-foreground text-xs">
                        {((count) => `${count} ${count === 1 ? "person" : "people"}`)(
                          members.filter((member) => member.role === role).length,
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <Fragment key={group.name}>
                    <tr>
                      <th
                        scope="colgroup"
                        colSpan={5}
                        className="pt-4 pb-1 text-left font-semibold"
                      >
                        {group.name}
                      </th>
                    </tr>
                    {group.items.map((item) => (
                      <tr key={item.id} className="border-b last:border-b-0 hover:bg-subtle">
                        <th scope="row" className="py-2.5 text-left font-normal">
                          {item.label}
                        </th>
                        {roles.map((role) => (
                          <td key={role} className="text-center">
                            {role === "Admin" ? (
                              <Lock
                                aria-label="Always allowed"
                                className="mx-auto size-4 text-muted-foreground"
                              />
                            ) : (
                              <Checkbox
                                aria-label={`${role}: ${item.label}`}
                                checked={rights[role].includes(item.id)}
                                onCheckedChange={(on) => toggle(role, item.id, on === true)}
                                className="mx-auto"
                              />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </Scroll>
    </AppFrame>
  );
}
