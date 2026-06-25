import React from "react";
import { Link } from "wouter";
import { Terminal, Clock, LayoutGrid, GitCompare } from "lucide-react";

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground group-hover:scale-105 transition-transform">
            <Terminal className="h-4 w-4" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            AI<span className="text-primary">Tool</span>Finder
          </span>
        </Link>
        <div className="flex items-center gap-1 text-sm">
          <Link
            href="/browse"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Browse</span>
          </Link>
          <Link
            href="/compare"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <GitCompare className="h-4 w-4" />
            <span className="hidden sm:inline">Compare</span>
          </Link>
          <Link
            href="/history"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
