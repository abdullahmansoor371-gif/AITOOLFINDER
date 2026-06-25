import React, { useState } from "react";
import { useLocation } from "wouter";
import { Search, Filter, LayoutGrid } from "lucide-react";
import { useGetTools, useGetCategories, GetToolsParams } from '@/lib/api-client';
import { AiToolCard } from "@/components/AiToolCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function Browse() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [freePlan, setFreePlan] = useState(searchParams.get("freePlan") === "true");
  const [easeOfUse, setEaseOfUse] = useState(searchParams.get("easeOfUse") || "");

  // Build params for API
  const params: GetToolsParams = {};
  if (q) params.q = q;
  if (category) params.category = category;
  if (freePlan) params.freePlan = true;
  if (easeOfUse) params.easeOfUse = easeOfUse as any;

  const { data: tools, isLoading: isLoadingTools } = useGetTools(params);
  const { data: categories } = useGetCategories();

  const toggleCategory = (catId: string) => {
    setCategory(prev => prev === catId ? "" : catId);
  };

  const toggleEase = (ease: string) => {
    setEaseOfUse(prev => prev === ease ? "" : ease);
  };

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-muted/30 border-b border-border py-12 mb-12">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mb-6">
            <LayoutGrid className="h-8 w-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Tool Directory
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Explore the complete database of free AI tools. Filter by category, difficulty, and more.
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-7xl flex flex-col lg:flex-row gap-8 items-start">
        {/* Filters sidebar */}
        <aside className="w-full lg:w-72 shrink-0 space-y-8 sticky top-24">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search tools..." 
              className="pl-12 h-12 text-base rounded-xl bg-card border-border shadow-sm focus-visible:ring-primary"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              data-testid="input-browse-search"
            />
          </div>

          <div className="space-y-6 bg-card/50 p-6 rounded-2xl border border-border">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Filter className="h-4 w-4 text-primary" /> Filters
              </h3>
              <button 
                onClick={() => { setQ(""); setCategory(""); setFreePlan(false); setEaseOfUse(""); }}
                className="text-xs text-muted-foreground hover:text-primary transition-colors font-medium uppercase tracking-wider"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Categories</Label>
              <div className="flex flex-wrap gap-2">
                {categories?.map(c => (
                  <Badge 
                    key={c.id} 
                    variant={category === c.id ? "default" : "outline"}
                    className="cursor-pointer transition-all hover:scale-105"
                    onClick={() => toggleCategory(c.id)}
                    data-testid={`badge-category-${c.id}`}
                  >
                    {c.name}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ease of Use</Label>
              <div className="flex flex-wrap gap-2">
                {["Beginner", "Intermediate", "Advanced"].map(ease => (
                  <Badge 
                    key={ease} 
                    variant={easeOfUse === ease ? "default" : "outline"}
                    className="cursor-pointer transition-all hover:scale-105"
                    onClick={() => toggleEase(ease)}
                    data-testid={`badge-ease-${ease}`}
                  >
                    {ease}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border/50">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${freePlan ? 'bg-primary border-primary text-primary-foreground' : 'border-input bg-background group-hover:border-primary/50'}`}>
                  {freePlan && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3 h-3"><polyline points="20 6 9 17 4 12" /></svg>}
                </div>
                <span className="text-sm font-medium">Free Plan Only</span>
                <input 
                  type="checkbox" 
                  className="hidden" 
                  checked={freePlan}
                  onChange={(e) => setFreePlan(e.target.checked)}
                  data-testid="checkbox-free-plan"
                />
              </label>
            </div>
          </div>
        </aside>

        {/* Results grid */}
        <div className="flex-1 w-full space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border/50">
            <p className="text-muted-foreground font-medium">
              Showing <strong className="text-foreground">{tools?.length || 0}</strong> tools
            </p>
          </div>

          {isLoadingTools ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : tools && tools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {tools.map(tool => (
                <AiToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="text-center py-32 border border-dashed border-border rounded-2xl bg-card/30">
              <h3 className="text-2xl font-bold mb-3">No tools found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                We couldn't find any tools matching your exact filter combination. Try clearing some filters.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
