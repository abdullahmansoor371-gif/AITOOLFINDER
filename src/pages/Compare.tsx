import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRightLeft, X, Plus, ExternalLink, CheckCircle2 } from "lucide-react";
import { useCompareTools, useGetTools } from '@/lib/api-client';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function Compare() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openSearch, setOpenSearch] = useState(false);
  const [, setLocation] = useLocation();

  const { data: allTools } = useGetTools();
  
  const compareMutation = useCompareTools();

  const handleSelectTool = (id: string) => {
    if (selectedIds.includes(id)) return;
    if (selectedIds.length >= 4) return;
    setSelectedIds(prev => [...prev, id]);
    setOpenSearch(false);
  };

  const handleRemoveTool = (id: string) => {
    setSelectedIds(prev => prev.filter(t => t !== id));
  };

  const handleCompare = () => {
    if (selectedIds.length < 2) return;
    compareMutation.mutate({ data: { ids: selectedIds } });
  };

  const loadPreset = (names: string[]) => {
    if (!allTools) return;
    const ids = names.map(n => allTools.find(t => t.name.toLowerCase() === n.toLowerCase())?.id).filter(Boolean) as string[];
    setSelectedIds(ids);
    compareMutation.mutate({ data: { ids } });
  };

  const selectedTools = selectedIds.map(id => allTools?.find(t => t.id === id)).filter(Boolean);

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-muted/30 border-b border-border py-12 mb-12">
        <div className="container mx-auto px-4 max-w-6xl text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mb-6">
            <ArrowRightLeft className="h-8 w-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Compare AI Tools
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Put up to 4 tools head-to-side. Compare features, ease of use, and find the true winner for your specific workflow.
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-6xl">
        <div className="bg-card border border-border p-6 sm:p-8 rounded-2xl mb-12 shadow-sm">
          <h3 className="text-lg font-bold mb-4 uppercase tracking-wider text-muted-foreground text-xs">Selected Tools ({selectedIds.length}/4)</h3>
          <div className="flex flex-wrap items-center gap-4 mb-8">
            {selectedTools.map(tool => (
              <Badge key={tool!.id} variant="secondary" className="px-4 py-2 text-sm flex items-center gap-2 border border-border/50 shadow-sm">
                <span className="font-bold">{tool!.name}</span>
                <button onClick={() => handleRemoveTool(tool!.id)} className="text-muted-foreground hover:text-destructive transition-colors" data-testid={`button-remove-${tool!.id}`}>
                  <X className="h-4 w-4" />
                </button>
              </Badge>
            ))}

            {selectedIds.length < 4 && (
              <Popover open={openSearch} onOpenChange={setOpenSearch}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="border-dashed h-10 px-4 text-muted-foreground hover:text-foreground">
                    <Plus className="h-4 w-4 mr-2" /> Add Tool
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0 w-80" align="start">
                  <Command>
                    <CommandInput placeholder="Search tools to compare..." />
                    <CommandList>
                      <CommandEmpty>No tools found.</CommandEmpty>
                      <CommandGroup>
                        {allTools?.filter(t => !selectedIds.includes(t.id)).map(tool => (
                          <CommandItem key={tool.id} onSelect={() => handleSelectTool(tool.id)}>
                            {tool.name}
                            <span className="ml-auto text-xs text-muted-foreground">{tool.category}</span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-border pt-6">
            <div className="space-x-2">
              <span className="text-sm text-muted-foreground font-medium mr-2">Presets:</span>
              <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => loadPreset(["ChatGPT", "Claude", "Gemini"])}>ChatGPT vs Claude vs Gemini</Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-muted hidden sm:inline-flex" onClick={() => loadPreset(["Midjourney", "DALL-E", "Leonardo AI"])}>Midjourney vs DALL-E</Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-muted hidden sm:inline-flex" onClick={() => loadPreset(["Cursor", "GitHub Copilot", "Codeium"])}>Cursor vs Copilot</Badge>
            </div>
            
            <Button 
              size="lg" 
              className="font-bold w-full sm:w-auto px-10" 
              onClick={handleCompare}
              disabled={selectedIds.length < 2 || compareMutation.isPending}
              data-testid="button-run-compare"
            >
              {compareMutation.isPending ? "Comparing..." : "Compare Now"}
            </Button>
          </div>
        </div>

        {compareMutation.isSuccess && compareMutation.data && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" /> Comparison Results
            </h2>
            
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xl">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="p-6 font-bold text-muted-foreground uppercase tracking-wider text-xs w-1/4">Criteria</th>
                    {compareMutation.data.tools.map(tool => (
                      <th key={tool.id} className="p-6 border-l border-border/50 w-1/4">
                        <div className="text-xl font-bold text-foreground mb-1">
                          <Link href={`/tool/${tool.id}`} className="hover:text-primary transition-colors">{tool.name}</Link>
                        </div>
                        <Badge variant="secondary" className="font-mono text-xs">{tool.category}</Badge>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {/* Basic Info Rows */}
                  <tr>
                    <td className="p-6 font-semibold bg-muted/10">Free Plan</td>
                    {compareMutation.data.tools.map(tool => (
                      <td key={tool.id} className="p-6 border-l border-border/50">
                        {tool.freePlan ? <span className="text-emerald-500 font-bold">Yes</span> : <span className="text-muted-foreground">No</span>}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 font-semibold bg-muted/10">Ease of Use</td>
                    {compareMutation.data.tools.map(tool => (
                      <td key={tool.id} className="p-6 border-l border-border/50">
                        <span className="font-medium">{tool.easeOfUse}</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 font-semibold bg-muted/10">Best For</td>
                    {compareMutation.data.tools.map(tool => (
                      <td key={tool.id} className="p-6 border-l border-border/50 text-sm text-muted-foreground">
                        {tool.bestFor}
                      </td>
                    ))}
                  </tr>
                  
                  {/* Dynamic Criteria Scores */}
                  {compareMutation.data.criteria.map((criterion, idx) => (
                    <tr key={idx}>
                      <td className="p-6 font-semibold bg-muted/10 capitalize">{criterion.name}</td>
                      {compareMutation.data.tools.map(tool => (
                        <td key={tool.id} className="p-6 border-l border-border/50">
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-lg">{criterion.scores[tool.id] || 0}/10</span>
                            <div className="h-2 w-full bg-muted rounded-full overflow-hidden max-w-[100px]">
                              <div 
                                className="h-full bg-primary transition-all" 
                                style={{ width: `${((criterion.scores[tool.id] || 0) / 10) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                  
                  {/* Action Row */}
                  <tr className="bg-muted/5 border-t-2 border-border">
                    <td className="p-6 font-semibold text-muted-foreground">Action</td>
                    {compareMutation.data.tools.map(tool => (
                      <td key={tool.id} className="p-6 border-l border-border/50">
                        <Button asChild className="w-full font-bold">
                          <a href={tool.url} target="_blank" rel="noreferrer">
                            Try {tool.name} <ExternalLink className="ml-2 h-4 w-4" />
                          </a>
                        </Button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
