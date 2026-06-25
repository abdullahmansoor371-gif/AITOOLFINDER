import React from "react";
import { Link } from "wouter";
import { ExternalLink, Check, Zap, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AiTool } from '@/lib/api-client/generated/api.schemas';

interface AiToolCardProps {
  tool: AiTool;
  isTopPick?: boolean;
}

export function AiToolCard({ tool, isTopPick = false }: AiToolCardProps) {
  return (
    <Card className={`flex flex-col h-full bg-card/50 backdrop-blur border-border hover:border-primary/50 transition-all duration-300 group ${isTopPick ? 'ring-2 ring-primary shadow-[0_0_30px_-10px_rgba(var(--primary),0.3)]' : ''}`}>
      {isTopPick && (
        <div className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider py-1.5 px-4 text-center flex justify-center items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> Top Pick
        </div>
      )}
      <CardHeader className="pb-4 flex-none">
        <div className="flex justify-between items-start gap-4 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="font-mono text-xs">{tool.category}</Badge>
            {tool.freePlan ? (
              <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20 font-medium">Free</Badge>
            ) : (
              <Badge className="bg-muted text-muted-foreground hover:bg-muted border-border font-medium">Paid</Badge>
            )}
            <Badge variant="outline" className="text-xs text-muted-foreground border-border/50">
              {tool.easeOfUse}
            </Badge>
          </div>
        </div>
        <div className="mb-2">
          <CardTitle className="text-2xl font-bold group-hover:text-primary transition-colors flex items-center gap-2">
            <Link href={`/tool/${tool.id}`} className="hover:underline">
              {tool.name}
            </Link>
          </CardTitle>
          {tool.tagline && <CardDescription className="text-base font-medium text-foreground/80 mt-1">{tool.tagline}</CardDescription>}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4">
        <p className="text-sm text-muted-foreground leading-relaxed">{tool.description}</p>
        
        {tool.features && tool.features.length > 0 && (
          <div className="mt-2 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Key Features</h4>
            <ul className="text-sm space-y-1.5">
              {tool.features.slice(0, 3).map((feature, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tool.bestFor && (
          <div className="mt-auto pt-4 border-t border-border/50">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Best For</h4>
            <p className="text-sm font-medium">{tool.bestFor}</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-4 border-t border-border/50 flex-none gap-3 flex-wrap sm:flex-nowrap">
        <Button asChild className="w-full font-semibold" data-testid={`link-tool-detail-${tool.id}`}>
          <Link href={`/tool/${tool.id}`}>
            View Details
          </Link>
        </Button>
        <Button asChild variant="outline" className="w-full font-semibold" data-testid={`link-tool-website-${tool.id}`}>
          <a href={tool.url} target="_blank" rel="noreferrer">
            Website <ExternalLink className="h-4 w-4 ml-2" />
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
