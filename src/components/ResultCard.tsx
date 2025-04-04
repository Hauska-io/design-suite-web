import { Button } from "@/components/ui/button";
import { Download, Link2, Wand2 } from "lucide-react";

export default function ResultCard({
  result,
  isLoading,
}: {
  result: any;
  isLoading: boolean;
}) {
  const handleCopyUrl = async () => {
    if (result?.imageUrl) {
      await navigator.clipboard.writeText(result.imageUrl);
    }
  };

  return (
    <div className="rounded-xl border bg-slate-50 dark:bg-card text-card-foreground backdrop-blur-sm shadow-sm h-fit">
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">Result</h2>
        <div className="min-h-[500px] flex items-center justify-center rounded-lg border border-muted-foreground/15 ">
          {isLoading && (
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">
                Processing your design...
              </p>
            </div>
          )}
          {!isLoading && !result && (
            <div className="text-center flex flex-col items-center gap-4">
              <Wand2 className="w-16 h-16 text-muted-foreground" />
              <div className="space-y-2">
                <p className="text-muted-foreground text-lg">
                  The result will appear here after processing.
                </p>
                <p className="text-sm text-muted-foreground">
                  Upload an image and set a prompt to get started.
                </p>
              </div>
            </div>
          )}
          {result && (
            <div className="w-full">
              <div className="relative aspect-video mb-6">
                <img
                  src={result.imageUrl}
                  alt="Result"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <div className="flex gap-4">
                <Button
                  asChild
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  <a href={result.imageUrl} download>
                    <Download className="mr-2" />
                    Download
                  </a>
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleCopyUrl}
                >
                  <Link2 className="mr-2" />
                  Copy URL
                </Button>
              </div>
              {result.details && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-2">Response Details</h3>
                  <pre className="rounded-lg bg-muted/10 p-4 overflow-auto text-sm">
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
