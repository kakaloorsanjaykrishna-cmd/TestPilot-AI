
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  FolderKanban,
  FileText,
  ClipboardList,
  Play,
  BrainCircuit,
  BarChart3,
  FileBarChart,
  Settings,
  Bot,
} from "lucide-react";

import { checkBackendHealth } from "../services/api";

const menuItems = [
  { name: "Home", icon: Home, href: "/" },
  { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { name: "Projects", icon: FolderKanban, href: "/projects" },
  { name: "Requirements", icon: FileText, href: "/requirements" },
  { name: "Test Cases", icon: ClipboardList, href: "/test-cases" },
  { name: "Test Execution", icon: Play, href: "/executions" },
  { name: "AI Failure Analysis", icon: BrainCircuit, href: "/failure-analysis" },
  { name: "Analytics", icon: BarChart3, href: "/analytics" },
  { name: "Reports", icon: FileBarChart, href: "/reports" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    let mounted = true;

    const verifyBackend = async () => {
      try {
        await checkBackendHealth();
        if (mounted) setBackendStatus("connected");
      } catch (error) {
        console.error("Backend connection failed:", error);
        if (mounted) setBackendStatus("disconnected");
      }
    };

    verifyBackend();
    const interval = setInterval(verifyBackend, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="sidebar">
      <Link href="/" className="sidebar-brand">
        <div className="brand-icon">
          <Bot size={26} strokeWidth={2.2} />
        </div>

        <div className="brand-copy">
          <h2>
            TestPilot <span>AI</span>
          </h2>
          <p>Autonomous QA Platform</p>
        </div>
      </Link>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              href={item.href}
              key={item.name}
              className={`sidebar-link ${active ? "active" : ""}`}
              aria-current={active ? "page" : undefined}
              title={item.name}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <Link
          href="/settings"
          className={`sidebar-link ${
            isActive("/settings") ? "active" : ""
          }`}
          title="Settings"
        >
          <Settings size={19} />
          <span>Settings</span>
        </Link>

        <div className="sidebar-status">
          <div className="sidebar-status-heading">
            <span className={`status-dot ${backendStatus}`} />
            <span>Backend connection</span>
          </div>

          <strong>
            {backendStatus === "connected"
              ? "API Connected"
              : backendStatus === "disconnected"
              ? "API Offline"
              : "Checking..."}
          </strong>
        </div>
      </div>
    </aside>
  );
}
