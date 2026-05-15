// app/(main)/dashboard/page.jsx

import React from "react";
import VideoList from "./_components/VideoList";
import ProtectedRoute from "@/app/_components/ProtectedRoute";

function Dashboard() {
  return (
    <ProtectedRoute>
      <div>
        <h2 className="font-bold text-3xl">My Videos</h2>
        <VideoList />
      </div>
    </ProtectedRoute>
  );
}

export default Dashboard;
