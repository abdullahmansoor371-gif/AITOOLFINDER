import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Search, ArrowRight, Zap, TrendingUp, Compass, Activity, ArrowRightLeft } from "lucide-react";

import { useRecommend, useGetPopularTools, useGetCategories } from '@/lib/api-client';
import { useSearch } from "@/lib/SearchContext";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const searchSchema = z.object({
  query: z.string().min(2, "Please enter a search query"),
});

const SUGGESTED_PROMPTS = [
  "I want to write essays",
  "I want to make logos",
  "I want to edit videos",
  "I want to learn coding",
  "I want to do research",
  "I want to plan trips",
  "I want to generate images",
  "I want to automate tasks",
];

const GOAL_PILLS = [
  "Study", "Write", "Create Images", "Create Videos", "Code", 
  "Research", "Start a Business", "Design", "Marketing", "Productivity"
];

export function Home() {
  const [, setLocation] = useLocation();
  const { setLastResult, setCurrentQuery } = useSearch();

  const form = useForm<z.infer<typeof searchSchema>>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      query: "",
    },
  });

  // Preload SEO tags
  useEffect(() => {
    document.title = "AI Tool Finder – Find the Best Free AI Tools";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Compare 80+ AI tools across 20 categories. Find the perfect AI tool for writing, coding, design, research, and more — completely free.");
    }
  }, []);

  const recommendMutation = useRecommend({
    mutation: {
      onSuccess: (data) => {
        setLastResult(data);
        setLocation("/results");
      },
    },
  });

  const { data: popularTools, isLoading: isLoadingPopular } = useGetPopularTools();
  const { data: categories, isLoading: isLoadingCategories } = useGetCategories();

  const onSubmit = (values: z.infer<typeof searchSchema>) => {
    setCurrentQuery(values.query);
    recommendMutation.mutate({ data: { query: values.query } });
  };

  const handleSuggestionClick = (prompt: string) => {
    form.setValue("query", prompt);
    setCurrentQuery(prompt);
    recommendMutation.mutate({ data: { query: prompt } });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 container mx-auto px-4 pb-20">
        <div className="max-w-4xl mx-auto mt-16 md:mt-24 mb-24 text-center">
          <Badge variant="outline" className="mb-8 px-4 py-1.5 font-mono text-xs border-primary/30 text-primary bg-primary/5 uppercase tracking-widest">
            <Zap className="h-3.5 w-3.5 mr-2 inline" /> 100% Free AI Directory
          </Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-balance">
            Find the Perfect AI Tool in Seconds.
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto text-balance leading-relaxed">
            Compare hundreds of AI tools, discover the best option for your needs, and learn exactly when to use each one.
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="relative group flex items-center mb-8">
              <FormField
                control={form.control}
                name="query"
                render={({ field }) => (
                  <FormItem className="w-full relative">
                    <FormControl>
                      <div className="relative flex items-center w-full shadow-2xl shadow-primary/5 rounded-2xl group-focus-within:shadow-primary/20 transition-all duration-500">
                        <Search className="absolute left-6 h-6 w-6 text-muted-foreground" />
                        <Input
                          placeholder="What do you want to do?"
                          className="w-full h-20 pl-16 pr-40 text-xl md:text-2xl rounded-2xl bg-card border-2 border-border focus-visible:ring-0 focus-visible:border-primary transition-all"
                          disabled={recommendMutation.isPending}
                          data-testid="input-search-query"
                          {...field}
                        />
                        <Button 
                          type="submit" 
                          size="lg"
                          disabled={recommendMutation.isPending || !form.watch("query")}
                          className="absolute right-3 h-14 rounded-xl px-8 font-bold text-lg"
                          data-testid="button-search-submit"
                        >
                          {recommendMutation.isPending ? "Analyzing..." : "Find"}
                        </Button>
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />
            </form>
          </Form>

          <div className="space-y-6">
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSuggestionClick(prompt)}
                  disabled={recommendMutation.isPending}
                  className="text-sm px-4 py-2 rounded-full border border-border bg-card/50 hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all text-muted-foreground whitespace-nowrap"
                  data-testid={`button-suggested-prompt-${prompt.replace(/\s+/g, '-')}`}
                >
                  "{prompt}"
                </button>
              ))}
            </div>

            <div className="pt-6 border-t border-border/50 max-w-3xl mx-auto">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Quick Select Goals</h3>
              <div className="flex flex-wrap justify-center gap-3">
                {GOAL_PILLS.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => handleSuggestionClick(`I want to ${goal.toLowerCase()}`)}
                    disabled={recommendMutation.isPending}
                    className="text-sm font-medium px-5 py-2.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-all shadow-sm"
                    data-testid={`button-goal-${goal.replace(/\s+/g, '-')}`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section className="mb-24">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-primary" /> Trending Tools
            </h2>
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/browse">View all <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingPopular ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-xl" />
              ))
            ) : (
              popularTools?.map((tool) => (
                <Card key={tool.id} className="bg-card/50 backdrop-blur border-border hover:border-primary/40 transition-all group h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-3">
                      <Badge variant="secondary" className="font-mono text-xs">{tool.category}</Badge>
                      {tool.freePlan ? (
                        <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">Free</Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">Paid</Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl group-hover:text-primary transition-colors flex items-center gap-2">
                      <Link href={`/tool/${tool.id}`} className="hover:underline">{tool.name}</Link>
                    </CardTitle>
                    {tool.tagline && <CardDescription className="text-base text-foreground/80 font-medium">{tool.tagline}</CardDescription>}
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{tool.description}</p>
                    <div className="mt-6 flex gap-3">
                      <Button asChild className="w-full" variant="secondary" data-testid={`link-popular-tool-${tool.id}`}>
                        <Link href={`/tool/${tool.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
          <div className="mt-8 sm:hidden">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/browse">View all <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Compass className="h-8 w-8 text-primary" /> Browse Categories
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {isLoadingCategories ? (
               Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))
            ) : (
              categories?.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/browse?category=${cat.id}`}
                  data-testid={`link-category-${cat.id}`}
                  className="p-6 rounded-xl border border-border bg-card/30 flex flex-col justify-center items-center text-center hover:bg-primary/5 hover:border-primary/50 transition-all cursor-pointer group"
                >
                  <span className="text-4xl mb-3 grayscale group-hover:grayscale-0 opacity-70 group-hover:opacity-100 transition-all group-hover:scale-110">{cat.icon}</span>
                  <span className="font-bold text-foreground group-hover:text-primary transition-colors">{cat.name}</span>
                  <span className="text-xs text-muted-foreground mt-1 font-medium">{cat.count} tools</span>
                </Link>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
