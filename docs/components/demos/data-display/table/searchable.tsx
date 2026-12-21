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
  budget: string;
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

const dues = ["Dec 08, 2026", "Dec 15, 2026", "Jan 12, 2027", "Jan 22, 2027", "Feb 05, 2027", "Feb 18, 2027"];
const budgets = ["$12,000", "$24,500", "$8,000", "$16,000", "$32,000", "$9,500"];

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
        { title: "Team", key: "team", filterDataType: "string" },
        { title: "Priority", key: "priority", filterDataType: "string" },
        { title: "Due date", key: "due", filterDataType: "string" },
        { title: "Budget", key: "budget", filterDataType: "string" },
        {
          title: "Status",
          key: "status",
          filterDataType: "string",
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
