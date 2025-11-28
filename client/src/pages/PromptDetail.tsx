import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Copy, ExternalLink, Sparkles } from "lucide-react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

export default function PromptDetail() {
  const params = useParams<{ id: string }>();
  const promptId = parseInt(params.id || "0");

  const { data: prompt, isLoading } = trpc.prompts.getById.useQuery({ id: promptId });
  const { data: category } = trpc.categories.list.useQuery();

  const handleCopyPrompt = () => {
    if (prompt?.prompt) {
      navigator.clipboard.writeText(prompt.prompt);
      toast.success("Prompt copied to clipboard!");
    }
  };

  const promptCategory = category?.find((c) => c.id === prompt?.categoryId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <div className="container py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="h-12 bg-muted animate-pulse rounded" />
            <div className="h-96 bg-muted animate-pulse rounded" />
            <div className="h-64 bg-muted animate-pulse rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <div className="container py-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl font-bold mb-4">Prompt Not Found</h1>
            <Link href="/">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Title and Category */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="h-6 w-6 text-primary" />
              {promptCategory && (
                <Badge variant="secondary" className="text-sm">
                  {promptCategory.name}
                </Badge>
              )}
            </div>
            <h1 className="text-4xl font-bold mb-3">{prompt.title}</h1>
            {prompt.description && (
              <p className="text-lg text-muted-foreground">{prompt.description}</p>
            )}
          </div>

          {/* Image */}
          {prompt.imageUrl && (
            <Card className="overflow-hidden">
              <img
                src={prompt.imageUrl}
                alt={prompt.title}
                className="w-full h-auto"
              />
            </Card>
          )}

          {/* Prompt Text */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Prompt</CardTitle>
                <Button onClick={handleCopyPrompt} size="sm">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-lg overflow-x-auto">
                {prompt.prompt}
              </pre>
            </CardContent>
          </Card>

          {/* Source */}
          {prompt.source && (
            <Card>
              <CardHeader>
                <CardTitle>Source</CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href={prompt.sourceUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  {prompt.source}
                </a>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
