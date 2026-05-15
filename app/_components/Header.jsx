// app/_components/Header.jsx

"use client";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/app/provider";
import Image from "next/image";
import React from "react";
import Authentication from "./Authentication";
import Link from "next/link";
import { LogOut } from "lucide-react";

const Header = () => {
  const { user, handleLogout } = useAuthContext();

  return (
    <div className="p-4 flex justify-between items-center">
      <div className="flex items-center gap-3">
        <Image src={"/logo.svg"} alt="logo" width={40} height={40} />
        <h2 className="text-2xl font-bold">Video Gen</h2>
      </div>
      <div>
        {!user ? (
          <Authentication>
            <Button>Get Started</Button>
          </Authentication>
        ) : (
          <div className="flex items-center gap-3">
            <Link href={"/dashboard"}>
              <Button>Dashboard</Button>
            </Link>
            {user?.pictureURL && (
              <Image
                src={user?.pictureURL}
                alt="user image"
                width={40}
                height={40}
                className="rounded-full"
              />
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2 text-white hover:bg-red-50 border-red-200"
            >
              <LogOut size={16} />
              Logout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
