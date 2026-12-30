import {
  AppWindowIcon,
  ClapperboardIcon,
  Gamepad2Icon,
  LayoutGridIcon,
  ShapesIcon,
} from "lucide-react"
import dynamic from "next/dynamic"

import { ShowcaseDemo } from "./showcase"

/*
 * What the editor shows. All but the overview download when they are shown.
 * Every id is also an address, such as /editor#kanban, so never rename one.
 */

/** The screens behind the tab Apps, whole ones first and their parts last. */
export const APPS = [
  {
    id: "dashboard",
    label: "Dashboard",
    Component: dynamic(() =>
      import("./dashboard").then((demo) => demo.DashboardDemo)
    ),
  },
  {
    id: "agent",
    label: "Agent",
    Component: dynamic(() => import("./agent").then((demo) => demo.AgentDemo)),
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
  {
    id: "kit",
    label: "Components",
    Component: dynamic(() => import("./kit").then((demo) => demo.KitDemo)),
  },
]

/** The tabs, in the order we always name them: apps, graphics, film and games. */
export const TABS = [
  {
    id: "showcase",
    label: "Overview",
    Icon: LayoutGridIcon,
    Component: ShowcaseDemo,
  },
  // Shows one of APPS.
  { id: "apps", label: "Apps", Icon: AppWindowIcon },
  {
    id: "graphics",
    label: "Graphics",
    Icon: ShapesIcon,
    Component: dynamic(() =>
      import("./graphics").then((demo) => demo.GraphicsDemo)
    ),
  },
  {
    id: "video",
    label: "Video",
    Icon: ClapperboardIcon,
    Component: dynamic(() => import("./video").then((demo) => demo.VideoDemo)),
  },
  {
    id: "game",
    label: "Games",
    Icon: Gamepad2Icon,
    Component: dynamic(() => import("./game").then((demo) => demo.GameDemo)),
  },
]
