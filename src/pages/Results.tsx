import React, { useEffect, useState, useMemo } from "react";
import { useLocation } from "wouter";
import { ChevronRight, Loader2, Sparkles, Filter, Search } from "lucide-react";
import { useSearch } from "@/lib/SearchContext";
import { AiToolCard } from "@/components/AiToolCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useGetCategories } from '@/lib/api-client';
import { Button } from "react-day-picker";

export function Results() {
  const [, setLocation] = useLocation();
  const { currentQuery, lastResult } = useSearch();

  const [filterQuery, setFilterQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterFreeOnly, setFilterFreeOnly] = useState(false);
  const [filterEase, setFilterEase] = useState("all");

  const { data: categories } = useGetCategories();

  useEffect(() => {
    // If we land here without a result and no current query, go back home
    if (!lastResult && !currentQuery) {
      setLocation("/");
    }
  }, [lastResult, currentQuery, setLocation]);

  if (!lastResult && currentQuery) {
    return (
      <div className="container mx-auto px-4 py-32 max-w-4xl flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full w-40 h-40 animate-pulse" />
          <Loader2 className="h-20 w-20 text-primary animate-spin relative z-10" />
        </div>
        <h2 className="text-4xl font-bold mb-6">Analyzing request...</h2>
        <p className="text-muted-foreground font-mono text-base max-w-lg text-center">
          Evaluating capabilities, pricing models, and community sentiment for "{currentQuery}".
        </p>
      </div>
    );
  }

  if (!lastResult) return null;

  // Client-side filtering of the returned results
  const filteredTools = lastResult.tools.filter(tool => {
    if (filterQuery && !tool.name.toLowerCase().includes(filterQuery.toLowerCase()) && !tool.description.toLowerCase().includes(filterQuery.toLowerCase())) return false;
    if (filterCategory !== "all" && tool.category !== filterCategory) return false;
    if (filterFreeOnly && !tool.freePlan) return false;
    if (filterEase !== "all" && tool.easeOfUse.toLowerCase() !== filterEase.toLowerCase()) return false;
    return true;
  });

  const bestChoiceTool = filteredTools.find(t => t.name === lastResult.bestChoice) || filteredTools[0];
  const otherTools = filteredTools.filter(t => t.id !== bestChoiceTool?.id);

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-muted/30 border-b border-border pt-12 pb-12 mb-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center gap-3 text-muted-foreground mb-6 font-mono text-sm">
            <span className="text-primary font-bold">QUERY</span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">"{lastResult.query}"</span>
            {lastResult.category && (
              <>
                <ChevronRight className="h-4 w-4" />
                <span className="text-foreground">{lastResult.category}</span>
              </>
            )}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
            Found {lastResult.totalCount} tools
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl">
            We evaluated the global AI ecosystem and found these completely free tools perfectly matched for your needs. No paywalls, guaranteed.
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-6xl flex flex-col lg:flex-row gap-8 items-start">
        {/* Filter Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-8 sticky top-24">
          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Filter className="h-5 w-5 text-primary" /> Filter Results
            </h3>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="search-filter" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Search Within</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="search-filter"
                    placeholder="Filter by name..." 
                    className="pl-9"
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    data-testid="input-filter-query"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</Label>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger data-testid="select-filter-category">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories?.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ease of Use</Label>
                <Select value={filterEase} onValueChange={setFilterEase}>
                  <SelectTrigger data-testid="select-filter-ease">
                    <SelectValue placeholder="Any Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Level</SelectItem>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-4 bg-card/50">
                <div className="space-y-0.5">
                  <Label htmlFor="free-plan" className="text-sm font-bold">Free Plan Only</Label>
                  <p className="text-xs text-muted-foreground">Must have a free tier</p>
                </div>
                <Switch 
                  id="free-plan" 
                  checked={filterFreeOnly}
                  onCheckedChange={setFilterFreeOnly}
                  data-testid="switch-filter-free"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Results List */}
        <div className="flex-1 w-full space-y-6">
          {filteredTools.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border rounded-xl bg-muted/20">
              <h3 className="text-xl font-bold mb-2">No tools match your filters</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your criteria or search again.</p>
              <Button onClick={() => {
                setFilterQuery(""); setFilterCategory("all"); setFilterFreeOnly(false); setFilterEase("all");
              }}>Clear Filters</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bestChoiceTool && (
                <div className="md:col-span-2">
                  <AiToolCard tool={bestChoiceTool} isTopPick={true} />
                </div>
              )}
              {otherTools.map((tool, idx) => (
                <div 
                  key={tool.id} 
                  className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both"
                  style={{ animationDelay: `${(idx + 1) * 100}ms` }}
                >
                  <AiToolCard tool={tool} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
