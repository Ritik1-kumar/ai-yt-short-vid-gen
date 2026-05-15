// app/_components/ProtectedRoute.jsx

"use client";
import { useAuthContext } from "@/app/provider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

const ProtectedRoute = ({ children }) => {
  const { user } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    // If user is explicitly null (not undefined), redirect to home
    if (user === null) {
      router.push("/");
    }
  }, [user, router]);

  // Show loading while checking authentication
  if (user === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin h-8 w-8" />
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  // If user is null, don't render anything (will redirect)
  if (user === null) {
    return null;
  }

  // User is authenticated, render the protected content
  return children;
};

export default ProtectedRoute;
