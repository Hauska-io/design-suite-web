import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import {
  BookOpen,
  Home,
  Building,
  Palette,
  Sparkles,
  Sofa,
  MessageSquare,
  CheckCircle,
  XCircle,
  Lightbulb,
  Target,
  Zap,
  Camera,
  Settings,
  ArrowRight,
} from "lucide-react";

interface GuidelineProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  bestPractices: string[];
  avoid: string[];
}

interface FeatureGuideProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  howToUse: string[];
}

interface PromptingGuideProps {
  title: string;
  sections: {
    title: string;
    content: string[];
    example?: string;
  }[];
}

const guidelines: Record<"interior" | "exterior", GuidelineProps> = {
  exterior: {
    title: "Exterior Image Guidelines",
    icon: <Building className="w-5 h-5" />,
    description:
      "Guidelines for uploading building and exterior architectural images",
    bestPractices: [
      "Ensure the **subject (building)** occupies at least **80% of the image** for optimal results.",
      "Include **textures** in elevation views to indicate siding materials, roofing, and other surfaces.",
      "Add **setting elements**, such as drawn-in landscaping, to improve contextual accuracy.",
    ],
    avoid: [
      "Uploading **.gif, .pdf, or other non-image file types** (only .png, .jpeg, or .svg are supported).",
      "Using **zoomed-out perspectives**, which result in poor image generation.",
      "Leaving **blank white spaces on walls** where textures (e.g., siding material) should be defined.",
    ],
  },
  interior: {
    title: "Interior Image Guidelines",
    icon: <Home className="w-5 h-5" />,
    description: "Best practices for interior space and room images",
    bestPractices: [
      "Upload files in **.png, .jpeg, or .svg formats** to ensure compatibility and quality.",
      "Ensure the **primary subject** takes up at least **80% of the frame** for clearer, more detailed results.",
      "Provide images with **clear indications of interior textures and materials** where applicable.",
      "Include **scene-setting elements** such as furniture layouts and specific design features to guide generation.",
    ],
    avoid: [
      "Submitting **.gif, .pdf, or other non-compatible file types**, as they will not be processed correctly.",
      "Using **overly zoomed-out images**, which reduce interior detail accuracy.",
      "Leaving **key areas blank or untextured**, as this impacts the quality of the generated output.",
    ],
  },
};

const featureGuides: Record<
  "style-transfer" | "render-enhancer" | "virtual-staging",
  FeatureGuideProps
> = {
  "style-transfer": {
    title: "Style Transfer Guidelines",
    icon: <Palette className="w-5 h-5" />,
    description:
      "Apply the style of one image to another while preserving structure",
    howToUse: [
      'Upload your image in the **"Source Image"** field and place your **reference image** underneath.',
      'Use the **"Customization Settings"** dropdown to adjust parameters:',
      "• **Structure Slider** – Controls how much of the original structure is preserved.",
      "• **Reference Image Weight** – Determines how strongly the style of the reference image is applied.",
      "Use the **Style Transfer Prompt** to guide the AI in producing your desired visual outcome.",
      "The **Negative Prompt** can be used to exclude specific elements from the generated image.",
      "Under **Style Mode**, choose from:",
      "• **Auto** – The AI will apply a range of stylistic decisions autonomously.",
      "• **Balanced** – A blend of human input and AI-generated style.",
      "• **Content-Focused** – Emphasizes accuracy and relevance to the original input content.",
      "• **Style-Focused** – Prioritizes aesthetic enhancements.",
      'Once your inputs are set, click **"Process Design"** to generate your styled render.',
    ],
  },
  "render-enhancer": {
    title: "Render Enhancer Guidelines",
    icon: <Sparkles className="w-5 h-5" />,
    description: "Enhance and improve the quality of your existing renders",
    howToUse: [
      'Upload your input image in the **"Source Image"** field.',
      'Click **"Process Design"** to activate the enhancer.',
      "The AI will refine the image to produce a **clearer, more vibrant and professionally enhanced result**.",
    ],
  },
  "virtual-staging": {
    title: "Virtual Staging Guidelines",
    icon: <Sofa className="w-5 h-5" />,
    description: "Transform empty rooms into beautifully furnished spaces",
    howToUse: [
      "Upload an image of an **empty room**.",
      "Use the **Design Prompt** field to describe all desired features and furnishings for the staged output.",
      "Upload your **reference image** to guide the staging style.",
      "Use the **Room Type** dropdown to specify the room (e.g., bedroom, living room).",
      "**Note:** Avoid uploading open space images that show multiple rooms (e.g., a living room with a kitchen in view), as this can confuse the AI.",
      "Select a **Room Style** from the dropdown to define the desired aesthetic (e.g., modern, coastal).",
      "Under **Processing Scenario**, choose between:",
      "• **Precise** – The AI closely follows the reference image.",
      "• **Creative** – The AI produces a unique and randomized interpretation.",
    ],
  },
};

const promptingGuide: PromptingGuideProps = {
  title: "Prompting Guide",
  sections: [
    {
      title: "Start with Natural Language",
      content: [
        "The AI understands best when you **describe the scene naturally** — like you're explaining it to a friend.",
        "Write in **full sentences**. Be **descriptive**. Give the AI something it can **visualize**.",
      ],
      example:
        "This house is located in Moab, Utah and has tan stucco, natural stone on the front, black shingles, and matching window trim. The lawn is landscaped with desert plants, and the lighting is soft from the evening sun.",
    },
    {
      title: "Prompt Building Blocks",
      content: [
        "Break it down into **simple layers**:",
        "🏠 **Architecture:**",
        "• **Style:** Modern farmhouse, Mid-century, Craftsman",
        "• **Materials:** Tan stucco, vertical siding, natural stone",
        "• **Details:** Black trim, cedar soffits, metal roof",
        "",
        "🌄 **Environment:**",
        "• **Location:** Moab, Utah",
        "• **Surroundings:** Desert plants, pine trees, mountains in the distance",
        "• **Time of Day:** Golden hour, morning light, overcast",
        "",
        "🪟 **Interior (if applicable):**",
        "• **Layout:** Open concept kitchen and living room",
        "• **Furnishings:** Mid-century modern couch, pendant lighting",
        "• **Finishes:** Oak floors, white walls, black hardware",
      ],
    },
    {
      title: "Avoid Short Fragments",
      content: [
        "❌ **Don't write like this:**",
        '"House, stone, black roof, desert, sunset"',
        "",
        "✅ **Instead, describe it fully:**",
        '"This is a one-story desert home with natural stone on the front elevation, a black shingled roof, and a landscaped yard with gravel paths and cacti. The lighting is warm from the setting sun."',
      ],
    },
    {
      title: "Use the Hauska Chatbot to Level Up",
      content: [
        "**Struggling to word your prompt?**",
        "Use the **chatbot** (bottom-right corner near the Hauska logo).",
        "Paste your idea and type:",
        '"**Make this natural language learning for the AI rendering prompt tool.**"',
        "✅ The chatbot will return a **cleaner, optimized version** ready for copy/paste.",
      ],
    },
    {
      title: "Iterate and Experiment",
      content: [
        "🧪 **Try different combos:**",
        "Start with **architecture** → add **style** → then **environment**.",
        "💡 **Pro Tip:** Run a basic version first, then build complexity in later versions.",
      ],
    },
  ],
};

// Helper function to render text with bold formatting
const renderFormattedText = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

// Helper function to clean and process text content
const processTextContent = (text: string) => {
  // Remove existing bullet points from the text since we'll add our own
  return text.replace(/^[•○]\s*/, "").trim();
};

// Helper function to determine content type
const getContentType = (text: string) => {
  if (text === "") return "spacer";
  if (text.startsWith("**Note:**")) return "note";
  if (text.startsWith("❌") || text.startsWith("✅")) return "section-header";
  if (text.startsWith('"') && text.endsWith('"')) return "quote";
  if (/^[🏠🌄🪟💡🧪]/.test(text)) return "emoji-header";
  // Check for sub-items (lines that start with • or have specific patterns)
  if (
    text.startsWith("• ") ||
    text.startsWith("○ ") ||
    (text.includes(":") &&
      (text.includes("**Style:**") ||
        text.includes("**Materials:**") ||
        text.includes("**Details:**") ||
        text.includes("**Location:**") ||
        text.includes("**Surroundings:**") ||
        text.includes("**Time of Day:**") ||
        text.includes("**Layout:**") ||
        text.includes("**Furnishings:**") ||
        text.includes("**Finishes:**") ||
        text.includes("**Auto**") ||
        text.includes("**Balanced**") ||
        text.includes("**Content-Focused**") ||
        text.includes("**Style-Focused**") ||
        text.includes("**Precise**") ||
        text.includes("**Creative**") ||
        text.includes("Style:") ||
        text.includes("Materials:") ||
        text.includes("Details:") ||
        text.includes("Location:") ||
        text.includes("Surroundings:") ||
        text.includes("Time of Day:") ||
        text.includes("Layout:") ||
        text.includes("Furnishings:") ||
        text.includes("Finishes:")))
  ) {
    return "sub-item";
  }
  return "main-item";
};

export default function DesignGuidelinesDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <BookOpen className="w-4 h-4" />
          User Guide
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <BookOpen className="w-5 h-5" />
            Hauska User Guide
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-auto">
          <Tabs defaultValue="features" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3 flex-shrink-0 bg-muted/50 dark:bg-black/30">
              <TabsTrigger
                value="features"
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 py-3"
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">Images & Features</span>
                <span className="sm:hidden">Features</span>
              </TabsTrigger>
              <TabsTrigger
                value="prompting"
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 py-3"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Prompting</span>
                <span className="sm:hidden">Prompts</span>
              </TabsTrigger>
              <TabsTrigger
                value="tips"
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 py-3"
              >
                <Lightbulb className="w-4 h-4" />
                Tips
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto mt-8">
              <TabsContent value="features" className="mt-0 space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">
                    Image Upload Guidelines
                  </h3>
                  <p className="text-muted-foreground">
                    Best practices for uploading images to get optimal results
                  </p>
                </div>

                <div className="grid gap-6">
                  {Object.entries(guidelines).map(([key, guideline]) => (
                    <div
                      key={key}
                      className="border rounded-lg p-6 bg-white dark:bg-card"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                          {guideline.icon}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">
                            {guideline.title}
                          </h4>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6 mt-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-bold text-base">
                              Best Practices
                            </span>
                          </div>
                          <ul className="space-y-2">
                            {guideline.bestPractices.map((practice, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-green-500 -mt-1 text-lg">
                                  •
                                </span>
                                <span className="text-sm leading-relaxed">
                                  {renderFormattedText(practice)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <XCircle className="w-5 h-5" />
                            <span className="font-bold text-base">Avoid</span>
                          </div>
                          <ul className="space-y-2">
                            {guideline.avoid.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-red-500 -mt-1 text-lg">
                                  •
                                </span>
                                <span className="text-sm leading-relaxed">
                                  {renderFormattedText(item)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-6 mt-8">
                  {Object.entries(featureGuides).map(([key, feature]) => (
                    <div
                      key={key}
                      className="border rounded-lg p-6 bg-white dark:bg-card"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                          {feature.icon}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{feature.title}</h4>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                          <Target className="w-5 h-5" />
                          <span className="font-bold text-base">
                            How to Use
                          </span>
                        </div>
                        <div className="space-y-2">
                          {feature.howToUse.map((step, idx) => {
                            const contentType = getContentType(step);
                            const cleanText = processTextContent(step);

                            if (contentType === "spacer") {
                              return <div key={idx} className="h-2" />;
                            }

                            if (contentType === "note") {
                              return (
                                <div
                                  key={idx}
                                  className="my-3 p-3 bg-amber-50 dark:bg-amber-900/30 border-l-4 border-amber-400 rounded-r-md"
                                >
                                  <p className="text-sm font-medium text-amber-800 dark:text-amber-100">
                                    {renderFormattedText(step)}
                                  </p>
                                </div>
                              );
                            }

                            if (contentType === "emoji-header") {
                              return (
                                <div key={idx} className="mt-4 mb-2">
                                  <p className="font-semibold text-base">
                                    {renderFormattedText(step)}
                                  </p>
                                </div>
                              );
                            }

                            return (
                              <div
                                key={idx}
                                className={cn(
                                  "flex items-start gap-2",
                                  contentType === "sub-item" && "ml-6"
                                )}
                              >
                                {contentType === "sub-item" ? (
                                  <span className="text-blue-500 mt-0 text-sm">
                                    •
                                  </span>
                                ) : (
                                  <span className="text-blue-500 -mt-1 text-lg">
                                    •
                                  </span>
                                )}
                                <span className="text-sm leading-relaxed">
                                  {renderFormattedText(cleanText)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="prompting" className="mt-0 space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">
                    {promptingGuide.title}
                  </h3>
                  <p className="text-muted-foreground">
                    Learn how to write effective prompts for better AI-generated
                    designs
                  </p>
                </div>

                <div className="grid gap-6">
                  {promptingGuide.sections.map((section, idx) => (
                    <div
                      key={idx}
                      className="border rounded-lg p-6 bg-white dark:bg-card"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                          <MessageSquare className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-lg">{section.title}</h4>
                      </div>

                      <div className="space-y-3">
                        {section.content.map((item, itemIdx) => {
                          const contentType = getContentType(item);
                          const cleanText = processTextContent(item);

                          if (contentType === "spacer") {
                            return <div key={itemIdx} className="h-3" />;
                          }

                          if (contentType === "section-header") {
                            return (
                              <div key={itemIdx} className="mt-4 mb-2">
                                <p className="font-bold text-base">
                                  {renderFormattedText(item)}
                                </p>
                              </div>
                            );
                          }

                          if (contentType === "quote") {
                            return (
                              <div
                                key={itemIdx}
                                className="my-2 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-md border-l-4 border-slate-400"
                              >
                                <p className="text-sm font-mono italic text-slate-700 dark:text-slate-200">
                                  {item}
                                </p>
                              </div>
                            );
                          }

                          if (contentType === "emoji-header") {
                            return (
                              <div key={itemIdx} className="mt-4 mb-2">
                                <p className="font-semibold text-base">
                                  {renderFormattedText(item)}
                                </p>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={itemIdx}
                              className={cn(
                                "flex items-start gap-2",
                                contentType === "sub-item" && "ml-6"
                              )}
                            >
                              {contentType === "sub-item" ? (
                                <span className="text-green-500 mt-0 text-sm">
                                  •
                                </span>
                              ) : (
                                <ArrowRight className="w-4 h-4 mt-1 text-green-500 flex-shrink-0" />
                              )}
                              <span className="text-sm leading-relaxed">
                                {renderFormattedText(cleanText)}
                              </span>
                            </div>
                          );
                        })}

                        {section.example && (
                          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-md border">
                            <p className="text-sm font-bold mb-3 text-blue-800 dark:text-blue-100">
                              📝 Good Prompt Example:
                            </p>
                            <p className="text-sm italic text-blue-700 dark:text-blue-200 leading-relaxed">
                              "{section.example}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="tips" className="mt-0 space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">
                    Pro Tips & Best Practices
                  </h3>
                  <p className="text-muted-foreground">
                    Expert advice to get the most out of Hauska
                  </p>
                </div>

                <div className="grid gap-6">
                  <div className="border rounded-lg p-6 bg-white dark:bg-card">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
                        <Zap className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-lg">Quick Start Tips</h4>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          Start with{" "}
                          <strong>high-quality, well-lit images</strong> for
                          best results
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Experiment with different prompts</strong> to
                          find your preferred style
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          Use the <strong>seed parameter</strong> to reproduce
                          results you like
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          Try <strong>different design types</strong> for varied
                          creative outcomes
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="border rounded-lg p-6 bg-white dark:bg-card">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
                        <Settings className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-lg">Advanced Settings</h4>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2">
                        <span className="text-orange-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          Adjust <strong>geometry settings</strong> to control
                          structural preservation
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-orange-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          Use <strong>negative prompts</strong> to exclude
                          unwanted elements
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-orange-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Higher render quality</strong> takes longer
                          but produces better results
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-orange-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Creative scenario mode</strong> allows for
                          more artistic interpretation
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="border rounded-lg p-6 bg-white dark:bg-card">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg">
                        <XCircle className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-lg">Common Issues</h4>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Blurry results</strong> often indicate
                          low-quality input images
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Unexpected results</strong> may be due to
                          conflicting prompt instructions
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Processing failures</strong> can occur with
                          unsupported file formats
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 -mt-1 text-lg">•</span>
                        <span className="text-sm leading-relaxed">
                          <strong>Very dark or overexposed images</strong> may
                          not process well
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
