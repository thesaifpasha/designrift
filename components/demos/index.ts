import dynamic from "next/dynamic"

import { ShowcaseDemo } from "./showcase"

/** Every demo, in tab order. All but the first download when they are shown. */
export const DEMOS = [
  {
    id: "showcase",
    label: "Overview",
    Component: ShowcaseDemo,
  },
  {
    id: "agent",
    label: "Agent",
    Component: dynamic(() => import("./agent").then((demo) => demo.AgentDemo)),
  },
  {
    id: "dashboard",
    label: "Dashboard",
    Component: dynamic(() =>
      import("./dashboard").then((demo) => demo.DashboardDemo)
    ),
  },
  {
    id: "kit",
    label: "Controls",
    Component: dynamic(() => import("./kit").then((demo) => demo.KitDemo)),
  },
  {
    id: "kanban",
    label: "Board",
    Component: dynamic(() =>
      import("./kanban").then((demo) => demo.KanbanDemo)
    ),
  },
  {
    id: "orders",
    label: "Orders",
    Component: dynamic(() =>
      import("./orders").then((demo) => demo.OrdersDemo)
    ),
  },
  {
    id: "chat",
    label: "Chat",
    Component: dynamic(() => import("./chat").then((demo) => demo.ChatDemo)),
  },
  {
    id: "charts",
    label: "Charts",
    Component: dynamic(() =>
      import("./charts").then((demo) => demo.ChartsDemo)
    ),
  },
  {
    id: "calendar",
    label: "Calendar",
    Component: dynamic(() =>
      import("./calendar").then((demo) => demo.CalendarDemo)
    ),
  },
  {
    id: "settings",
    label: "Settings",
    Component: dynamic(() =>
      import("./settings").then((demo) => demo.SettingsDemo)
    ),
  },
]
