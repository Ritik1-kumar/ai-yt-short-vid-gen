// app/(main)/provider.jsx

"use client";
import { SidebarProvider } from "@/components/ui/sidebar";
import React, { useEffect } from "react";
import AppSidebar from "./_components/AppSidebar";
import AppHeader from "./_components/AppHeader";
import { useAuthContext } from "@/app/provider";
import { useRouter } from "next/navigation";

function DashboardProvider({ children }) {
  const { user } = useAuthContext();
  const router = useRouter();
  useEffect(() => {
    user && CheckUserAuthenticated();
  }, [user]);

  const CheckUserAuthenticated = () => {
    if (!user) {
      router.replace("/");
    }
  };
  return (
    <div>
      <SidebarProvider>
        <AppSidebar />
        <div className="w-full">
          <AppHeader />
          <div className="p-10">{children}</div>
        </div>
      </SidebarProvider>
    </div>
  );
}

export default DashboardProvider;
