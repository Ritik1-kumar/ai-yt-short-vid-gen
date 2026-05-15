// app/provider.js

"use client";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import React, { useContext, useEffect, useState } from "react";
import { auth } from "../configs/firebaseConfig";
import { AuthContext } from "./_context/AuthContext";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

const Provider = ({ children }) => {
  const [user, setUser] = useState();
  const createUser = useMutation(api.users.CreateNewUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("User state changed:", user);

      if (user) {
        const result = await createUser({
          name: user?.displayName,
          email: user?.email,
          pictureURL: user?.photoURL,
        });
        console.log(result);
        setUser(result);
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      console.log("User signed out successfully");
      // Redirect to home page
      window.location.href = "/";
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div>
      <AuthContext.Provider value={{ user, handleLogout }}>
        <NextThemesProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </NextThemesProvider>
      </AuthContext.Provider>
    </div>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  return context;
};

export default Provider;
