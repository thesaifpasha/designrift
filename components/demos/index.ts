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
    id: "graphics",
    label: "Graphics",
    Component: dynamic(() =>
      import("./graphics").then((demo) => demo.GraphicsDemo)
    ),
  },
  {
    id: "video",
    label: "Video",
    Component: dynamic(() => import("./video").then((demo) => demo.VideoDemo)),
  },
  {
    id: "game",
    label: "Game",
    Component: dynamic(() => import("./game").then((demo) => demo.GameDemo)),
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
    label: "Components",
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
    id: "planner",
    label: "Planner",
    Component: dynamic(() =>
      import("./planner").then((demo) => demo.PlannerDemo)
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
