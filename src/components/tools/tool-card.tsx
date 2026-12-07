"use client";

import Link from "next/link";
import * as LucideIcons from "lucide-react";
import { ToolDefinition } from "@/types";
import { cn } from "@/lib/utils";
import { categoryStyle } from "@/config/category-style";
import { NEW_TAB } from "@/lib/new-tab";

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = tool.icon ? (LucideIcons[tool.icon as keyof typeof LucideIcons] as React.ElementType) : LucideIcons.File;
  const isPlanned = tool.status === "planned";

  return (
    <Link
      href={tool.href}
      {...NEW_TAB}
      className={cn(
        "kp-card kp-card-hover group relative flex flex-col p-6",
        "focus:outline-none focus-visible:ring-4 focus-visible:ring-lilac",
        isPlanned && "opacity-80"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={cn("kp-tile h-12 w-12 rounded-xl", categoryStyle(tool.category).tile)}>
          {Icon && <Icon size={22} strokeWidth={2} aria-hidden="true" />}
        </div>
        {isPlanned && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-paper text-ink-soft">
            Planned
          </span>
        )}
      </div>
      
      <h3 className="mb-2 font-display text-lg font-extrabold tracking-tight text-ink">
        {tool.name}
      </h3>
      <p className="text-sm text-ink-soft line-clamp-2">
        {tool.description}
      </p>
    </Link>
  );
}
