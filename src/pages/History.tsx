import React from "react";
import { Link } from "wouter";
import { Clock, Search, ChevronRight } from "lucide-react";
import { useGetHistory } from '@/lib/api-client';
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function History() {
  const { data: history, isLoading } = useGetHistory();

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-muted/30 border-b border-border py-12 mb-12">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mb-6">
            <Clock className="h-8 w-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Search History
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Review your past discoveries and pick up right where you left off.
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-4xl">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : history && history.length > 0 ? (
          <div className="space-y-4">
            {history.map((item) => (
              <Card key={item.id} className="bg-card hover:border-primary/50 transition-colors group">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between p-6">
                    <div className="flex items-start gap-4">
                      <div className="mt-1 bg-secondary rounded-full p-2 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                        <Search className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold mb-1">"{item.query}"</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                          {item.category && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-border" />
                              <span className="font-medium text-foreground">{item.category}</span>
                            </>
                          )}
                          <span className="w-1 h-1 rounded-full bg-border" />
                          <Badge variant="outline">{item.resultCount} tools</Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="group-hover:translate-x-1 transition-transform">
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-border rounded-2xl bg-card/30">
            <h3 className="text-2xl font-bold mb-3">No history yet</h3>
            <p className="text-muted-foreground mb-8">You haven't searched for any tools recently.</p>
            <Button asChild size="lg">
              <Link href="/">Start Searching</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
