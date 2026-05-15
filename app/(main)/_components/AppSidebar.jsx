// app/(main)/_components/AppSidebar.jsx

"use client";
import React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Gem,
  HomeIcon,
  LucideFileVideo,
  Search,
  WalletCards,
  WalletCardsIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthContext } from "@/app/provider";

const MenuItems = [
  {
    name: "Home",
    icon: HomeIcon,
    link: "/dashboard",
  },
  {
    name: "Create New Video",
    icon: LucideFileVideo,
    link: "/create-new-video",
  },
  {
    name: "Billing",
    icon: WalletCardsIcon,
    link: "/billing",
  },
];

function AppSidebar() {
  const path = usePathname();
  const { user } = useAuthContext();
  console.log(path);
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-3 w-full justify-center">
          <Image src={"/logo.svg"} alt="logo" width={40} height={40} />
          <h2 className="text-2xl font-bold">Video Gen</h2>
        </div>
        <h2 className="text-lg text-gray-400 text-center mt-3">
          AI Short Video Generator
        </h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <div className="mx-5 mt-8">
              <Link href={"/create-new-video"}>
                <Button className="w-full">+ Create New Video</Button>
              </Link>
            </div>
            <SidebarMenu>
              {MenuItems.map((menu, index) => (
                <SidebarMenuItem key={index} className="mt-3">
                  <SidebarMenuButton
                    isActive={path == menu.link}
                    className="p-5"
                  >
                    <Link
                      href={menu.link}
                      className="flex items-center gap-4 p-3"
                    >
                      <menu.icon className="w-5 h-5" />
                      <span>{menu.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter>
        <div className="p-5 border rounded-lg mb-6 bg-gray-800">
          <div className="flex items-center justify-between">
            <Gem className="text-gray-400" />
            <h2 className="text-gray-400">{user?.credits} Credits Left</h2>
          </div>
          <Link href="/billing">
            <Button className="w-full mt-3">Buy More Credits</Button>
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar;
