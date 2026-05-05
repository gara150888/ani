"use client"

import * as React from "react"

import { NavProjects } from "@/components/layout/nav-projects"
import { NavUser } from "@/components/layout/nav-user"
import { TeamSwitcher } from "@/components/layout/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { GalleryVerticalEndIcon, AudioLinesIcon, TerminalIcon, LayoutDashboardIcon, CircleUser, Trophy, BadgePlus, CheckCircle2 } from "lucide-react"
import { NavProjectsAdmin } from "./nav-projects-admin"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: (<GalleryVerticalEndIcon />),
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: (<AudioLinesIcon />),
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: (<TerminalIcon />),
      plan: "Free",
    },
  ],
  projects: [
    {
      name: "Dashboard",
      url: "/dashboard",
      icon: (<LayoutDashboardIcon />),
    },
    {
      name: "Joined Matches",
      url: "/joined",
      icon: (<CheckCircle2 />),
    },
    {
      name: "Create Challenge",
      url: "/challenges/create",
      icon: (<Trophy />),
    },
    {
      name: "Deposit Coins",
      url: "/deposit",
      icon: (<BadgePlus />),
    },
    {
      name: "Profile",
      url: "/profile",
      icon: (<CircleUser />),
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavProjects projects={data.projects} />
        <NavProjectsAdmin />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
