// app/(main)/_components/AppHeader.jsx

"use client";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/app/provider";
import Image from "next/image";
import React from "react";
import { LogOut } from "lucide-react";

function AppHeader() {
  const { user, handleLogout } = useAuthContext();

  return (
    <div className="p-3 flex justify-between items-center">
      <SidebarTrigger />
      <div className="flex items-center gap-3">
        <Image
          src={user?.pictureURL}
          alt="User"
          width={40}
          height={40}
          className="rounded-full"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="flex items-center gap-2 text-white  hover:bg-red-50 border-red-200"
        >
          <LogOut size={16} />
          Logout
        </Button>
      </div>
    </div>
  );
}

export default AppHeader;
