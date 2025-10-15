

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Camera,
  Map,
  Users,
  Languages,
  BrainCircuit,
  GraduationCap,
  ClipboardCheck,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tutor", label: "AI Tutor", icon: BrainCircuit },
  { href: "/solver", label: "Problem Solver", icon: Camera },
  { href: "/practice", label: "Practice", icon: GraduationCap },
  { href: "/career-roadmap", label: "Career Roadmap", icon: Map },
  { href: "/goals", label: "Study Goals", icon: ClipboardCheck },
  { href: "/grade-essay", label: "Essay Grader", icon: FileText },
  { href: "/language", label: "Language Tutor", icon: Languages },
  { href: "/virtual-classroom", label: "Classroom", icon: Users },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent className="flex flex-col">
          <SidebarHeader className="p-4">
             <div className="flex items-center gap-3">
              <Logo />
             </div>
          </SidebarHeader>
          <SidebarMenu className="flex-1 px-4">
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                  tooltip={item.label}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <SidebarFooter className="p-4">
            <div className="flex items-center gap-3">
              <Link href="/settings">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="https://picsum.photos/seed/1/100/100" alt="@student" data-ai-hint="student avatar" />
                  <AvatarFallback>M</AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex flex-col overflow-hidden group-data-[collapsible=icon]:hidden">
                <Link href="/settings">
                  <p className="font-semibold truncate">Mukund</p>
                  <p className="text-xs text-muted-foreground truncate">
                    mukund@example.com
                  </p>
                </Link>
                 <SidebarMenuButton
                    asChild
                    variant="ghost"
                    className="h-auto p-0 justify-start text-muted-foreground hover:text-foreground mt-2"
                    tooltip="Log Out"
                  >
                    <Link href="/login">
                      <LogOut className="w-4 h-4 mr-2"/>
                      <span>Log Out</span>
                    </Link>
                  </SidebarMenuButton>
              </div>
            </div>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold font-headline">
            {navItems.find(item => pathname.startsWith(item.href))?.label || "LearnSmart"}
          </h1>
          <Button asChild variant="ghost" size="icon">
            <Link href="/settings">
              <Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </Button>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background/80">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
