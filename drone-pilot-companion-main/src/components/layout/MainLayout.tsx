import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

interface MainLayoutProps {
  children: ReactNode;
  isConnected?: boolean;
}

export const MainLayout = ({ children, isConnected = true }: MainLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar isConnected={isConnected} />
      <main className="ml-64 min-h-screen">
        {children}
      </main>
    </div>
  );
};