import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  UploadIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  HelpCircle,
  X,
  Shuffle,
} from "lucide-react";
import { Input } from "./ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";

export default function UploadCard({
  setIsLoading,
  setResult,
}: {
  setIsLoading: (isLoading: boolean) => void;
  setResult: (result: any) => void;
}) {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [geometry, setGeometry] = useState([1]);
  const [creativity, setCreativity] = useState([0.3]);
  const [dynamic, setDynamic] = useState([5]);
  const [sharpen, setSharpen] = useState([0.5]);
  const [seed, setSeed] = useState("453463");
  const [requestId, setRequestId] = useState<string>("");

  // New state for the redesigned Advanced Mode
  const [designType, setDesignType] = useState<"interior" | "exterior" | null>(
    null
  );

  const [advancedMode, setAdvancedMode] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(URL.createObjectURL(file));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setImage(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleResetImage = () => {
    setImage(null);
    const input = document.getElementById("imageInput") as HTMLInputElement;
    if (input) {
      input.value = "";
    }
  };

  const generateRandomSeed = () => {
    const randomSeed = Math.floor(100000 + Math.random() * 900000).toString();
    setSeed(randomSeed);
  };

  useEffect(() => {
    generateRandomSeed();
    setDesignType("interior");
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 5000));

    setIsLoading(false);
    setResult(true);
  };

  const handleCheckStatus = async () => {
    console.log("Checking status for request:", requestId);
  };

  return (
    <div className="rounded-xl border bg-slate-50 dark:bg-card backdrop-blur-sm shadow-sm">
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">Upload Image & Set Prompt</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div
            className="rounded-lg border border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors bg-background"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              type="file"
              id="imageInput"
              className="hidden"
              accept="image/*"
              onChange={handleImageUpload}
            />
            {!image && (
              <label
                htmlFor="imageInput"
                className="flex flex-col items-center gap-2 py-12 cursor-pointer"
              >
                <UploadIcon className="w-8 h-8 text-slate-400 dark:text-muted-foreground" />
                <p className="text-sm text-slate-400 dark:text-muted-foreground">
                  Drag & Drop or Click to Upload
                </p>
              </label>
            )}
            {image && (
              <div className="relative">
                <button
                  onClick={handleResetImage}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <img
                  src={image}
                  alt="Preview"
                  className="w-full object-fit rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="promptInput" className="font-semibold">
              Design Prompt
            </Label>
            <Textarea
              id="promptInput"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="resize-none bg-background"
              placeholder="Transform an existing architectural blueprint into a modern, AI-enhanced design with sleek geometric lines and a vibrant neon finish..."
              rows={4}
            />
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-semibold text-md">
                  Design Type
                </Label>
                <Select
                  value={designType || ""}
                  onValueChange={(value) =>
                    setDesignType(value as "interior" | "exterior" | null)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a design type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="interior">Interior Design</SelectItem>
                    <SelectItem value="exterior">Exterior Design</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="py-2">
            <div
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Label className="flex items-center gap-2 font-semibold text-md">
                Customization Settings
              </Label>
              {showAdvanced ? (
                <ChevronUpIcon className="w-4 h-4" />
              ) : (
                <ChevronDownIcon className="w-4 h-4" />
              )}
            </div>

            {showAdvanced && (
              <div className="space-y-6 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center mb-2.5">
                      <Label className="text-sm">Geometry</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="ml-2">
                            <HelpCircle className="w-4 h-4 text-slate-500" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          Adjusts focus on geometric shapes. Higher values
                          create angular designs; lower values make them softer.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Slider
                      value={geometry}
                      onValueChange={setGeometry}
                      min={0}
                      max={1}
                      step={0.1}
                    />
                    <div className="flex justify-between px-[2px] mt-2.5">
                      <span className="text-xs text-slate-500">0</span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.2
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.4
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.6
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.8
                      </span>
                      <span className="text-xs text-slate-500">1</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center mb-2.5">
                      <Label className="text-sm">Creativity</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="ml-2">
                            <HelpCircle className="w-4 h-4 text-slate-500" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          Controls AI creativity. Higher values make designs
                          more unique; lower values keep them conventional.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Slider
                      value={creativity}
                      onValueChange={setCreativity}
                      min={0}
                      max={1}
                      step={0.1}
                    />
                    <div className="flex justify-between px-[2px] mt-2.5">
                      <span className="text-xs text-slate-500">0</span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.2
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.4
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.6
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.8
                      </span>
                      <span className="text-xs text-slate-500">1</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center mb-2.5">
                      <Label className="text-sm">Dynamic</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="ml-2">
                            <HelpCircle className="w-4 h-4 text-slate-500" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          Sets design energy. Higher values add movement; lower
                          values keep it static.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Slider
                      value={dynamic}
                      onValueChange={setDynamic}
                      min={0}
                      max={10}
                      step={1}
                    />
                    <div className="flex justify-between px-[2px] mt-2.5">
                      <span className="text-xs text-slate-500">0</span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        2
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        4
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        6
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        8
                      </span>
                      <span className="text-xs text-slate-500">10</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center mb-2.5">
                      <Label className="text-sm">Sharpen</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="ml-2">
                            <HelpCircle className="w-4 h-4 text-slate-500" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          Adjusts detail sharpness. Higher values make it
                          crisper; lower values soften it.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Slider
                      value={sharpen}
                      onValueChange={setSharpen}
                      min={0}
                      max={1}
                      step={0.1}
                    />
                    <div className="flex justify-between px-[2px] mt-2.5">
                      <span className="text-xs text-slate-500">0</span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.2
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.4
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.6
                      </span>
                      <span className="text-xs text-slate-500 -translate-x-[10%]">
                        0.8
                      </span>
                      <span className="text-xs text-slate-500">1</span>
                    </div>
                  </div>

                  <div className="w-full col-span-2">
                    <div className="flex items-center mb-2">
                      <Label className="text-sm">Seed</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="ml-2">
                            <HelpCircle className="w-4 h-4 text-slate-500" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          Unique number for design variation. Change it to get a
                          new result with the same settings.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        type="text"
                        value={seed}
                        onChange={(e) => setSeed(e.target.value)}
                        className="w-full pr-10"
                        placeholder="453463"
                      />
                      <button
                        onClick={generateRandomSeed}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                        type="button"
                      >
                        <Shuffle className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button type="submit" className="w-full">
            Process Design
          </Button>
        </form>

        {/* Simple Advanced Mode Section */}
        <div className="space-y-4 pt-5 border-t border-foreground/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Label
                htmlFor="advancedMode"
                className="font-semibold cursor-pointer"
              >
                Advanced Mode
              </Label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <HelpCircle className="w-4 h-4 text-slate-500" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  Seperate API Calls (Process in background)
                </TooltipContent>
              </Tooltip>
            </div>
            <Switch
              id="advancedMode"
              checked={advancedMode}
              onCheckedChange={(checked) => {
                setAdvancedMode(checked);
              }}
            />
          </div>
          {advancedMode && (
            <div className="relative">
              <Input
                type="text"
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
                placeholder="Enter request ID"
                className="w-full pr-[120px] "
              />
              <Button
                type="button"
                onClick={handleCheckStatus}
                className="absolute right-0 top-0 h-full rounded-l-none bg-blue-500 hover:bg-blue-600 text-white"
              >
                Check Status
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
