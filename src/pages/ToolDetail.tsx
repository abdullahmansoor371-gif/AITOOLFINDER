import React from "react";
import { useParams, Link, useLocation } from "wouter";
import { ArrowLeft, ExternalLink, Check, Zap, ArrowRightLeft } from "lucide-react";
import { useGetTool, useGetTools, getGetToolQueryKey } from '@/lib/api-client';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AiToolCard } from "@/components/AiToolCard";

export function ToolDetail() {
  const params = useParams();
  const id = params.id as string;
  const [, setLocation] = useLocation();

  const { data: tool, isLoading } = useGetTool(id, { 
    query: { enabled: !!id, queryKey: getGetToolQueryKey(id) } 
  });

  const { data: similarTools, isLoading: isLoadingSimilar } = useGetTools(
    { category: tool?.category },
    { query: { enabled: !!tool?.category } }
  );

  const filteredSimilar = similarTools?.filter(t => t.id !== id).slice(0, 3);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-4xl space-y-8">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h2 className="text-3xl font-bold mb-4">Tool not found</h2>
        <Button asChild><Link href="/browse">Browse all tools</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header Section */}
      <div className="bg-muted/20 border-b border-border pt-12 pb-16 mb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <Button variant="ghost" asChild className="mb-8 -ml-4 text-muted-foreground hover:text-foreground">
            <Link href="/browse"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Directory</Link>
          </Button>
          
          <div className="flex flex-col md:flex-row gap-8 items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 font-mono text-sm px-3 py-1">
                  {tool.category}
                </Badge>
                {tool.freePlan ? (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-3 py-1">Free Tier Available</Badge>
                ) : (
                  <Badge variant="outline" className="px-3 py-1">Paid Only</Badge>
                )}
                <Badge variant="outline" className="px-3 py-1 border-border/50 text-muted-foreground">
                  {tool.easeOfUse}
                </Badge>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">{tool.name}</h1>
              {tool.tagline && <p className="text-2xl text-primary font-medium mb-6">{tool.tagline}</p>}
              
              <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mb-8">
                {tool.description}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Button size="lg" asChild className="font-bold text-lg px-8 h-14" data-testid="button-visit-website">
                  <a href={tool.url} target="_blank" rel="noreferrer">
                    Visit Website <ExternalLink className="h-5 w-5 ml-2" />
                  </a>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="font-bold text-lg px-8 h-14"
                  onClick={() => setLocation(`/compare`)}
                  data-testid="button-compare-this"
                >
                  <ArrowRightLeft className="h-5 w-5 mr-2" /> Compare this tool
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-5xl space-y-16">
        
        {/* Features & Best For */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <Card className="bg-card/50 backdrop-blur border-border overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-primary to-primary/20 w-full" />
              <CardContent className="p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" /> Key Capabilities
                </h3>
                {tool.features && tool.features.length > 0 ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {tool.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="mt-1 h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-muted-foreground leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No specific features listed.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="bg-secondary border-none h-full">
              <CardContent className="p-8 flex flex-col h-full justify-center text-center">
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Best Suited For</h3>
                <p className="text-2xl font-bold leading-tight">
                  {tool.bestFor || "General audience looking to explore AI capabilities."}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Similar Tools Section */}
        {filteredSimilar && filteredSimilar.length > 0 && (
          <div className="pt-16 border-t border-border/50">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Similar in {tool.category}</h2>
              <Button variant="ghost" asChild>
                <Link href={`/browse?category=${tool.category}`}>View all</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredSimilar.map(t => (
                <AiToolCard key={t.id} tool={t} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
