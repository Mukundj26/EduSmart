"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  BrainCircuit,
  Camera,
  Award,
  Map,
  ListTodo,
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
  { href: "/learn", label: "Learning Session", icon: BookOpen },
  { href: "/grade-essay", label: "Essay Grader", icon: FileText },
  { href: "/tutor", label: "Personalized Tutor", icon: BrainCircuit },
  { href: "/image-solver", label: "Image Solver", icon: Camera },
  { href: "/certifications", label: "Certifications", icon: Award },
  { href: "/career-roadmap", label: "Career Roadmap", icon: Map },
  { href: "/goals", label: "Study Goals", icon: ListTodo },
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
                  isActive={pathname === item.href}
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
              <Avatar className="h-10 w-10">
                <AvatarImage src="https://placehold.co/100x100.png" alt="@student" data-ai-hint="student avatar" />
                <AvatarFallback>M</AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden group-data-[collapsible=icon]:hidden">
                <p className="font-semibold truncate">Mukund</p>
                <p className="text-xs text-muted-foreground truncate">
                  mukund@example.com
                </p>
              </div>
              <SidebarMenuButton
                asChild
                variant="ghost"
                className="group-data-[collapsible=icon]:!w-10 group-data-[collapsible=icon]:!h-10 shrink-0"
                tooltip="Log Out"
              >
                <Link href="/login">
                  <LogOut />
                </Link>
              </SidebarMenuButton>
            </div>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold font-headline">
            {navItems.find(item => item.href === pathname)?.label || "LearnSmart"}
          </h1>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
            <span className="sr-only">Settings</span>
          </Button>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background/80">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
