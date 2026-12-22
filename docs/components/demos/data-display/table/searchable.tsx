"use client";

import { useState } from "react";
import { Chip, Table } from "@/lib/ui";

type Status = "Active" | "In review" | "Pending" | "Inactive" | "Failed";

type Project = {
  id: string;
  name: string;
  owner: string;
  team: string;
  priority: "High" | "Medium" | "Low";
  due: string;
  budget: number;
  status: Status;
};

const rows: [string, string, string, Status][] = [
  ["Northstar", "Maya Chen", "Design", "Active"],
  ["Atlas", "Eren Kaya", "Engineering", "In review"],
  ["Horizon", "Leah Kim", "Research", "Pending"],
  ["Relay", "Noah Brown", "Operations", "Inactive"],
  ["Harbor", "Zeynep Aydın", "Content", "Active"],
  ["Meridian", "Alex Morgan", "Engineering", "Failed"],
  ["Summit", "Deniz Arslan", "Design", "In review"],
  ["Fieldnote", "Taylor Reed", "Research", "Active"],
  ["Lumen", "Selin Demir", "Product", "Pending"],
  ["Orchard", "Sam Patel", "Operations", "Inactive"],
  ["Canvas", "Jamie Park", "Design", "Active"],
  ["Bridge", "Emre Yılmaz", "Product", "In review"],
];

const dues = ["2026-12-08", "2026-12-15", "2027-01-12", "2027-01-22", "2027-02-05", "2027-02-18"];
const budgets = [12000, 24500, 8000, 16000, 32000, 9500];

// Hücrede okunur biçim; filtre ham değer üzerinde çalışır (tarih aralığı, min/max)
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" });
const toOptions = (values: string[]) => values.map((value) => ({ value, text: value }));

const projects: Project[] = rows.map(([name, owner, team, status], index) => ({
  id: String(index + 1),
  name,
  owner,
  team,
  status,
  priority: (["High", "Medium", "Low"] as const)[index % 3],
  due: dues[index % 6],
  budget: budgets[index % 6],
}));

const statusColor: Record<Status, "green" | "blue" | "orange" | "gray" | "red"> = {
  Active: "green",
  "In review": "blue",
  Pending: "orange",
  Inactive: "gray",
  Failed: "red",
};

export function TableSearchable() {
  const [, setSelected] = useState<Project[]>([]);

  return (
    <Table
      trackBy={(item) => item.id}
      data={projects}
      selections={setSelected}
      pagination={{ totalRecords: projects.length, perPage: 5 }}
      columns={[
        { title: "Project", key: "name", filterDataType: "string" },
        { title: "Owner", key: "owner", filterDataType: "string" },
        {
          title: "Team",
          key: "team",
          filterDataType: "string",
          filters: toOptions(["Content", "Design", "Engineering", "Operations", "Product", "Research"]),
        },
        {
          title: "Priority",
          key: "priority",
          filterDataType: "string",
          filters: toOptions(["High", "Medium", "Low"]),
        },
        {
          title: "Due date",
          key: "due",
          filterDataType: "date-multiple",
          render: (item) => day.format(new Date(`${item.due}T00:00:00`)),
        },
        { title: "Budget", key: "budget", filterDataType: "number", render: (item) => money.format(item.budget) },
        {
          title: "Status",
          key: "status",
          filterDataType: "string",
          filters: toOptions(["Active", "In review", "Pending", "Inactive", "Failed"]),
          render: (item) => <Chip text={item.status} color={statusColor[item.status]} variant="surface" size="sm" />,
        },
      ]}
      config={{
        locale: "en",
        isSearchable: true,
        isProperties: true,
        isStriped: true,
        globalSearch: { placeholder: "Search projects, owners, teams..." },
        columnManagement: { storageKey: "docs-table-search" },
      }}
    />
  );
}
