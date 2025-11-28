import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, Copy, ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const { data: categories, isLoading: categoriesLoading } = trpc.categories.list.useQuery();
  const { data: allPrompts, isLoading: promptsLoading } = trpc.prompts.list.useQuery();
  const { data: searchResults, isLoading: searchLoading } = trpc.prompts.search.useQuery(
    { query: searchQuery },
    { enabled: isSearching && searchQuery.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearching(true);
    }
  };

  const handleCopyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    toast.success("Prompt copied to clipboard!");
  };

  const displayPrompts = isSearching ? searchResults : allPrompts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Nano Banana Prompts
              </h1>
            </div>
            {isAuthenticated && (
              <Link href="/add-prompt">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Prompt
                </Button>
              </Link>
            )}
          </div>
          <p className="text-muted-foreground">
            A curated collection of the best AI image generation prompts for Nano Banana Pro
          </p>
        </div>
      </header>

      <main className="container py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search prompts by title, description, or content..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value === "") {
                  setIsSearching(false);
                }
              }}
              className="pl-10 pr-4 py-6 text-lg"
            />
          </div>
        </form>

        {/* Categories */}
        {!isSearching && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Browse by Category</h2>
            {categoriesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories?.map((category) => (
                  <Link key={category.id} href={`/category/${category.slug}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary">
                      <CardHeader>
                        <CardTitle className="text-lg">{category.name}</CardTitle>
                        {category.description && (
                          <CardDescription>{category.description}</CardDescription>
                        )}
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Prompts Grid */}
        <section>
          <h2 className="text-2xl font-bold mb-6">
            {isSearching ? `Search Results (${searchResults?.length || 0})` : "All Prompts"}
          </h2>
          {(promptsLoading || searchLoading) ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayPrompts?.map((prompt) => (
                <Card key={prompt.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  {prompt.imageUrl && (
                    <div className="aspect-video overflow-hidden bg-muted">
                      <img
                        src={prompt.imageUrl}
                        alt={prompt.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-lg line-clamp-2">{prompt.title}</CardTitle>
                    {prompt.description && (
                      <CardDescription className="line-clamp-2">{prompt.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleCopyPrompt(prompt.prompt)}
                        className="flex-1"
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Prompt
                      </Button>
                      <Link href={`/prompt/${prompt.id}`}>
                        <Button size="sm" variant="outline">
                          View
                        </Button>
                      </Link>
                    </div>
                    {prompt.source && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ExternalLink className="h-3 w-3" />
                        <a
                          href={prompt.sourceUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary truncate"
                        >
                          {prompt.source}
                        </a>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8 bg-white/50">
        <div className="container text-center text-muted-foreground">
          <p>
            Data sourced from{" "}
            <a
              href="https://github.com/jslabxyz/awesome-nanobanana-pro"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              awesome-nanobanana-pro
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
