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
import {
  useInteriorDesign,
  useExteriorDesign,
  useStyleTransfer,
  useRenderEnhancer,
  useVirtualStaging,
  useDesignStatus,
} from "@/hooks/useDesign";
import { toast } from "sonner";
import { trackDesign } from "@/lib/vercelAnalytics";

interface UploadCardProps {
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  setResult: (result: {
    inputImageUrl: string;
    resultImageUrl: string;
    status: "starting" | "processing" | "success";
  }) => void;
  result: {
    inputImageUrl: string;
    resultImageUrl: string;
    status: "starting" | "processing" | "success";
  } | null;
  setProcessingTime: (processingTime: number) => void;
}

export default function UploadCard({
  isLoading,
  setIsLoading,
  setResult,
  setProcessingTime,
}: UploadCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Parameters for render enhancer
  const [geometry, setGeometry] = useState([1]);
  const [creativity, setCreativity] = useState([0.3]);
  const [dynamic, setDynamic] = useState([5]);
  const [sharpen, setSharpen] = useState([0.5]);

  // Common parameters
  const [seed, setSeed] = useState<number>(12345);
  const [designType, setDesignType] = useState<
    | "interior"
    | "exterior"
    | "style-transfer"
    | "render-enhancer"
    | "virtual-staging"
  >("interior");

  // Interior/Exterior specific parameters
  const [imageType, setImageType] = useState("3dmass");
  const [scenario, setScenario] = useState("creative");
  const [geometry_input, setGeometryInput] = useState([75]);
  const [renderStyle, setRenderStyle] = useState("realistic");
  const [renderspeed, setRenderspeed] = useState("best");

  // Style Transfer specific parameters
  const [referenceImageUrl, setReferenceImageUrl] = useState<string | null>(
    null
  );
  const [referenceImageFile, setReferenceImageFile] = useState<File | null>(
    null
  );
  const [structure, setStructure] = useState([0.85]);
  const [styleMode, setStyleMode] = useState("auto");
  const [refimgweight, setRefimgweight] = useState([0.9]);

  // Common optional parameters
  const [negativePrompt, setNegativePrompt] = useState("");

  // Virtual Staging specific parameters
  const [roomType, setRoomType] = useState("living room");
  const [roomStyle, setRoomStyle] = useState("modern");

  const interiorDesignMutation = useInteriorDesign();
  const exteriorDesignMutation = useExteriorDesign();
  const styleTransferMutation = useStyleTransfer();
  const renderEnhancerMutation = useRenderEnhancer();
  const virtualStagingMutation = useVirtualStaging();

  const [designId, setDesignId] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<number>(Date.now());

  const designStatusQuery = useDesignStatus(designId || "", !!designId);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageUpload(e.target.files[0]);
    }
  };

  const validateFileType = (file: File): boolean => {
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
    return validTypes.includes(file.type);
  };

  const handleImageUpload = (file: File) => {
    if (!validateFileType(file)) {
      toast.error(
        "Unsupported file type. Please upload JPG, PNG, or GIF files only."
      );
      return;
    }

    // Create a URL for the image
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageUrl(e.target.result as string);
        setImageFile(file);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetImage = () => {
    setImageUrl(null);
    setImageFile(null);
    const input = document.getElementById("imageInput") as HTMLInputElement;
    if (input) {
      input.value = "";
    }
  };

  const generateRandomSeed = () => {
    const randomSeed = Math.floor(100000 + Math.random() * 900000).toString();
    setSeed(parseInt(randomSeed));
  };

  const handleRandomSeed = () => {
    generateRandomSeed();
  };

  useEffect(() => {
    generateRandomSeed();
  }, []);

  // Define wrapper functions for tracking option changes
  const handleGeometryChange = (value: number[]) => {
    setGeometry(value);
  };

  const handleCreativityChange = (value: number[]) => {
    setCreativity(value);
  };

  const handleDynamicChange = (value: number[]) => {
    setDynamic(value);
  };

  const handleSharpenChange = (value: number[]) => {
    setSharpen(value);
  };

  const handleSeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setSeed(isNaN(value) ? 0 : value);
  };

  const handleDesignTypeChange = (value: string) => {
    setDesignType(
      value as
        | "interior"
        | "exterior"
        | "style-transfer"
        | "render-enhancer"
        | "virtual-staging"
    );
  };

  const handleStructureChange = (value: number[]) => {
    setStructure(value);
  };

  const handleRefImgWeightChange = (value: number[]) => {
    setRefimgweight(value);
  };

  const handleStyleModeChange = (value: string) => {
    setStyleMode(value);
  };

  const handleImageTypeChange = (value: string) => {
    setImageType(value);
  };

  const handleScenarioChange = (value: string) => {
    setScenario(value);
  };

  const handleGeometryInputChange = (value: number[]) => {
    setGeometryInput(value);
  };

  const handleRenderStyleChange = (value: string) => {
    setRenderStyle(value);
  };

  const handleRenderspeedChange = (value: string) => {
    setRenderspeed(value);
  };

  const handleNegativePromptChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setNegativePrompt(e.target.value.substring(0, 200));
  };

  const handleRoomTypeChange = (value: string) => {
    setRoomType(value);
  };

  const handleRoomStyleChange = (value: string) => {
    setRoomStyle(value);
  };

  const handleReferenceImageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleReferenceImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleReferenceFileInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      handleReferenceImageUpload(e.target.files[0]);
    }
  };

  // Update the handleReferenceImageUpload function to check file types
  const handleReferenceImageUpload = (file: File) => {
    // Check if the file is an image with supported type
    if (!validateFileType(file)) {
      toast.error(
        "Unsupported file type. Please upload JPG, PNG, or GIF files only."
      );
      return;
    }

    // Create a URL for the image
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setReferenceImageUrl(e.target.result as string);
        setReferenceImageFile(file);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetReferenceImage = () => {
    setReferenceImageUrl(null);
    setReferenceImageFile(null);
    const input = document.getElementById(
      "referenceImageInput"
    ) as HTMLInputElement;
    if (input) {
      input.value = "";
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!imageFile) {
      toast.error("Please upload an image first");
      return;
    }

    // For style transfer, we need a reference image
    if (designType === "style-transfer" && !referenceImageFile) {
      toast.error("Please upload a reference image for style transfer");
      return;
    }

    // Prompt is required for all design types except style-transfer
    if (designType !== "style-transfer" && !prompt.trim()) {
      toast.error("Prompt is required");
      return;
    }

    setIsLoading(true);

    // Use a fresh timestamp and immediately set it to state
    const currentStartTime = Date.now();
    setStartTime(currentStartTime);

    // Use a local variable for the current calculation to ensure accurate timing
    const processStartTime = currentStartTime;

    try {
      // Create basic options with common parameters
      const options: any = {
        seed,
        designType,
        prompt,
        imageFile,
        negative_prompt: negativePrompt,
      };

      // Add design-specific parameters based on design type
      if (designType === "interior" || designType === "exterior") {
        // Interior/Exterior specific parameters
        options.imageType = imageType;
        options.scenario = scenario;
        options.geometry_input = geometry_input[0];
        options.styles = renderStyle;
        options.renderspeed = renderspeed;
      } else if (designType === "style-transfer") {
        // Style Transfer specific parameters
        options.referenceImage = referenceImageFile;
        options.structure = structure[0];
        options.style = styleMode;
        options.refimgweight = refimgweight[0];
      } else if (designType === "render-enhancer") {
        // Render Enhancer specific parameters
        options.geometry = geometry[0];
        options.creativity = creativity[0];
        options.dynamic = dynamic[0];
        options.sharpen = sharpen[0];
      } else if (designType === "virtual-staging") {
        // Virtual Staging specific parameters
        options.referenceImage = referenceImageFile; // Optional
        options.roomtype = roomType;
        options.roomstyle = roomStyle;
        options.scenario = scenario;
      }

      let response;

      // Track the design request
      trackDesign.requestSubmitted(designType);

      // Call the appropriate design service based on design type
      if (designType === "interior") {
        response = await interiorDesignMutation.mutateAsync(options);
      } else if (designType === "exterior") {
        response = await exteriorDesignMutation.mutateAsync(options);
      } else if (designType === "style-transfer") {
        response = await styleTransferMutation.mutateAsync(options);
      } else if (designType === "render-enhancer") {
        response = await renderEnhancerMutation.mutateAsync(options);
      } else if (designType === "virtual-staging") {
        response = await virtualStagingMutation.mutateAsync(options);

        // Virtual staging returns the result directly, not through polling
        if (response.status === "success") {
          // Check for nested error status
          if (response.data?.status === "error") {
            // Use type assertion to access possible message property
            const errorMessage =
              (response.data as any)?.message || "Error in virtual staging";
            toast.error(errorMessage);
            setIsLoading(false);
            return;
          }

          if (response.data?.message) {
            const endTime = Date.now();
            const processingTimeSeconds = Math.round(
              (endTime - processStartTime) / 1000
            );

            // Set the result directly with the base64 image
            setResult({
              inputImageUrl: imageUrl || "",
              resultImageUrl: response.data.message,
              status: "success",
            });

            setProcessingTime(processingTimeSeconds);
            setIsLoading(false);
            toast.success(
              `Virtual staging completed successfully! (${processingTimeSeconds}s)`
            );
            return;
          } else {
            toast.error("Failed to complete virtual staging");
            setIsLoading(false);
            return;
          }
        } else {
          toast.error("Failed to complete virtual staging");
          setIsLoading(false);
          return;
        }
      } else {
        // For other types not yet implemented
        toast.error("This design type is not yet implemented");
        setIsLoading(false);
        return;
      }

      // For other design types that return job IDs for polling
      // Check if the request was successful
      if (response.status === "success") {
        // Check for nested error status
        if (response.data?.status === "error") {
          // Use type assertion to access possible message property
          const errorMessage =
            (response.data as any)?.message || "Error in design request";
          toast.error(errorMessage);
          setIsLoading(false);
          return;
        }

        if (response.data?.id) {
          // Set the design ID for status polling
          setDesignId(response.data.id);

          // Set initial result with status "starting"
          setResult({
            inputImageUrl: imageUrl || "",
            resultImageUrl: "",
            status: "starting",
          });
        } else {
          toast.error("Failed to submit design request");
          setIsLoading(false);
        }
      } else {
        toast.error("Failed to submit design request");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error submitting design request:", error);
      toast.error("An error occurred while submitting your design request");
      setIsLoading(false);
    }
  };

  // Effect to handle status changes
  useEffect(() => {
    if (!designId || !designStatusQuery.data) return;

    const statusData = designStatusQuery.data;

    if (statusData.status === "success") {
      const designStatus = statusData.data.status;

      if (designStatus === "starting" || designStatus === "processing") {
        // Update the result with the current status
        setResult({
          inputImageUrl: imageUrl || "",
          resultImageUrl: "",
          status: designStatus,
        });
      } else if (
        designStatus === "success" &&
        Array.isArray(statusData.data.message) &&
        statusData.data.message.length > 0
      ) {
        // Design is complete, update the result
        const endTime = Date.now();
        const processingTimeSeconds = Math.round((endTime - startTime) / 1000);

        setResult({
          inputImageUrl: imageUrl || "",
          resultImageUrl: statusData.data.message[0],
          status: "success",
        });

        setProcessingTime(processingTimeSeconds);
        setIsLoading(false);
        setDesignId(null);

        toast.success(
          `Design generated successfully! (${processingTimeSeconds}s)`
        );
      } else if (designStatus === "error") {
        // Show the error message from the API if available
        const errorMessage =
          statusData.data.message || "Error generating design";
        toast.error(errorMessage);
        setIsLoading(false);
        setDesignId(null);
      }
    }
  }, [
    designStatusQuery.data,
    designId,
    startTime,
    imageUrl,
    setResult,
    setProcessingTime,
    setIsLoading,
  ]);

  return (
    <div className="rounded-xl border bg-slate-50 dark:bg-card backdrop-blur-sm shadow-sm">
      <div className="p-6 space-y-6">
        {/* <h2 className="text-xl font-semibold">Upload Image & Set Prompt</h2> */}

        <div className="space-y-4 design-type mt-4">
          <div className="space-y-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2 font-semibold text-md -mt-4">
                  Design Type
                </Label>
              </div>
              <Select
                disabled={isLoading}
                value={designType || ""}
                onValueChange={(value) =>
                  handleDesignTypeChange(
                    value as
                      | "interior"
                      | "exterior"
                      | "style-transfer"
                      | "render-enhancer"
                      | "virtual-staging"
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a design type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="interior">Interior Design</SelectItem>
                  <SelectItem value="exterior">Exterior Design</SelectItem>
                  <SelectItem value="style-transfer">Style Transfer</SelectItem>
                  <SelectItem value="render-enhancer">
                    Render Enhancer
                  </SelectItem>
                  <SelectItem value="virtual-staging">
                    Virtual Staging
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label className="font-semibold">
              {designType === "style-transfer"
                ? "Source Image"
                : designType === "virtual-staging"
                ? "Empty Room Image"
                : "Source Image"}
            </Label>
            <div
              className="rounded-lg border border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors bg-background duration-0 upload-image"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="imageInput"
                className="hidden"
                accept="image/jpeg,image/jpg,image/png,image/gif"
                onChange={handleFileInputChange}
              />
              {!imageUrl && (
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
              {imageUrl && (
                <div className="relative">
                  <button
                    onClick={handleResetImage}
                    className="absolute top-2 right-2 p-1 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full object-fit rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>

          {designType === "style-transfer" && (
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label className="font-semibold">Reference Image</Label>
                <div
                  className="rounded-lg border border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors bg-background duration-0 upload-image"
                  onDragOver={handleDragOver}
                  onDrop={handleReferenceImageDrop}
                >
                  <input
                    type="file"
                    id="referenceImageInput"
                    className="hidden"
                    accept="image/jpeg,image/jpg,image/png,image/gif"
                    onChange={handleReferenceFileInputChange}
                  />
                  {!referenceImageUrl && (
                    <label
                      htmlFor="referenceImageInput"
                      className="flex flex-col items-center gap-2 py-12 cursor-pointer"
                    >
                      <UploadIcon className="w-8 h-8 text-slate-400 dark:text-muted-foreground" />
                      <p className="text-sm text-slate-400 dark:text-muted-foreground">
                        Upload Reference Image for Style Transfer
                      </p>
                    </label>
                  )}
                  {referenceImageUrl && (
                    <div className="relative">
                      <button
                        onClick={handleResetReferenceImage}
                        className="absolute top-2 right-2 p-1 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <img
                        src={referenceImageUrl}
                        alt="Reference Preview"
                        className="w-full object-fit rounded-lg"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {designType !== "style-transfer" && (
            <div className="space-y-2 design-prompt">
              <div className="flex items-center justify-between">
                <Label htmlFor="promptInput" className="font-semibold">
                  Design Prompt
                </Label>
                <p
                  className={`text-xs text-muted-foreground text-right ${
                    prompt.length > 490 ? "text-red-500" : ""
                  }`}
                >
                  {prompt.length}/500 characters
                </p>
              </div>

              <Textarea
                disabled={isLoading}
                id="promptInput"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value.substring(0, 500))}
                className="resize-none bg-background"
                placeholder="Transform an existing architectural blueprint into a modern, AI-enhanced design with sleek geometric lines and a vibrant neon finish..."
                rows={4}
                maxLength={500}
              />
            </div>
          )}

          {designType !== "render-enhancer" && (
            <div className="py-2 custom-settings">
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
                  <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Render Enhancer Specific Parameters */}
                    {(designType as string) === "render-enhancer" && (
                      <>
                        <div className="col-span-2 sm:col-span-1">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">Geometry</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="w-72">
                                Adjusts focus on geometric shapes. Higher values
                                create angular designs; lower values make them
                                softer.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={geometry}
                            onValueChange={handleGeometryChange}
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

                        <div className="col-span-2 sm:col-span-1">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">Creativity</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="w-72">
                                Controls AI creativity. Higher values make
                                designs more unique; lower values keep them
                                conventional.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={creativity}
                            onValueChange={handleCreativityChange}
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

                        <div className="col-span-2 sm:col-span-1">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">Dynamic</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="w-72">
                                Sets design energy. Higher values add movement;
                                lower values keep it static.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={dynamic}
                            onValueChange={handleDynamicChange}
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

                        <div className="col-span-2 sm:col-span-1">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">Sharpen</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="w-72">
                                Adjusts detail sharpness. Higher values make it
                                crisper; lower values soften it.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={sharpen}
                            onValueChange={handleSharpenChange}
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

                        <div className={`col-span-2`}>
                          <div className="space-y-2">
                            <div className="flex items-center">
                              <Label className="text-sm">Seed</Label>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="ml-2">
                                    <HelpCircle className="w-4 h-4 text-slate-500" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Unique number for design variation. Change it
                                  to get a new result with the same settings.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <div className="relative">
                              <Input
                                type="text"
                                value={seed.toString()}
                                onChange={handleSeedChange}
                                className="w-full pr-10"
                                placeholder="453463"
                                disabled={isLoading}
                              />
                              <button
                                onClick={handleRandomSeed}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                                type="button"
                              >
                                <Shuffle className="w-4 h-4 text-slate-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {(designType === "interior" ||
                      designType === "exterior") && (
                      <>
                        <div className="col-span-2">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">Geometric Input</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="w-72">
                                Adjusts focus on geometric shapes. Higher values
                                create angular designs; lower values make them
                                softer.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={geometry_input}
                            onValueChange={handleGeometryInputChange}
                            min={0}
                            max={100}
                            step={1}
                          />
                          <div className="flex justify-between px-[2px] mt-2.5">
                            <span className="text-xs text-slate-500">0</span>
                            <span className="text-xs text-slate-500">25</span>
                            <span className="text-xs text-slate-500">50</span>
                            <span className="text-xs text-slate-500">75</span>
                            <span className="text-xs text-slate-500">100</span>
                          </div>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <div className="space-y-2">
                            <Label className="text-sm">Image Type</Label>
                            <Select
                              disabled={isLoading}
                              value={imageType}
                              onValueChange={handleImageTypeChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select image type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="3dmass">
                                  3D Mass Model
                                </SelectItem>
                                <SelectItem value="drawing">
                                  Architectural Drawing
                                </SelectItem>
                                <SelectItem value="wireframe">
                                  Wireframe
                                </SelectItem>
                                <SelectItem value="construction">
                                  Construction
                                </SelectItem>
                                <SelectItem value="photo">
                                  Photorealistic
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <div className="space-y-2">
                            <Label className="text-sm">
                              Processing Scenario
                            </Label>
                            <Select
                              disabled={isLoading}
                              value={scenario}
                              onValueChange={handleScenarioChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select scenario" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="exact">Precise</SelectItem>
                                <SelectItem value="creative">
                                  Creative
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <div className="space-y-2">
                            <Label className="text-sm">Rendering Style</Label>
                            <Select
                              disabled={isLoading}
                              value={renderStyle}
                              onValueChange={handleRenderStyleChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select style" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="realistic">
                                  Photorealistic
                                </SelectItem>
                                <SelectItem value="cgi">CGI Style</SelectItem>
                                <SelectItem value="night">Nighttime</SelectItem>
                                <SelectItem value="sketch">
                                  Hand-drawn Sketch
                                </SelectItem>
                                <SelectItem value="watercolor">
                                  Watercolor
                                </SelectItem>
                                <SelectItem value="illustration">
                                  Illustration
                                </SelectItem>
                                <SelectItem value="none">No Style</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <div className="space-y-2">
                            <div className="flex items-center mb-2.5 mt-0.5">
                              <Label className="text-sm">Render Quality</Label>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="ml-2">
                                    <HelpCircle className="w-4 h-4 text-slate-500" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent className="w-72">
                                  Best quality will take longer to render, low
                                  quality will render faster.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <Select
                              disabled={isLoading}
                              value={renderspeed}
                              onValueChange={handleRenderspeedChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select render quality" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="best">Best</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className={`col-span-2`}>
                          <div className="space-y-2">
                            <div className="flex items-center">
                              <Label className="text-sm">Seed</Label>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="ml-2">
                                    <HelpCircle className="w-4 h-4 text-slate-500" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent className="w-72">
                                  Unique number for design variation. Change it
                                  to get a new result with the same settings.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <div className="relative">
                              <Input
                                type="text"
                                value={seed.toString()}
                                onChange={handleSeedChange}
                                className="w-full pr-10"
                                placeholder="453463"
                                disabled={isLoading}
                              />
                              <button
                                onClick={handleRandomSeed}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                                type="button"
                              >
                                <Shuffle className="w-4 h-4 text-slate-500" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="col-span-2">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Negative Prompt</Label>
                              <p className="text-xs text-muted-foreground text-right">
                                {negativePrompt.length}/200 characters
                              </p>
                            </div>
                            <Textarea
                              disabled={isLoading}
                              value={negativePrompt}
                              onChange={handleNegativePromptChange}
                              className="resize-none bg-background"
                              placeholder="Elements to exclude from generation..."
                              rows={2}
                              maxLength={200}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Style Transfer Specific Parameters */}
                    {designType === "style-transfer" && (
                      <>
                        <div className="col-span-2 sm:col-span-1">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">Structure</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                How much of the original structure to preserve
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={structure}
                            onValueChange={handleStructureChange}
                            min={0}
                            max={1}
                            step={0.05}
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

                        <div className="col-span-2 sm:col-span-1">
                          <div className="flex items-center mb-2.5">
                            <Label className="text-sm">
                              Reference Image Weight
                            </Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="ml-2">
                                  <HelpCircle className="w-4 h-4 text-slate-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                How strongly to apply the reference image style
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Slider
                            disabled={isLoading}
                            value={refimgweight}
                            onValueChange={handleRefImgWeightChange}
                            min={0}
                            max={1}
                            step={0.05}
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

                        <div className="col-span-2">
                          <div className="space-y-2 design-prompt">
                            <div className="flex items-center justify-between mt-2">
                              <Label htmlFor="promptInput" className="text-sm">
                                Style Transfer Prompt
                              </Label>
                              <p
                                className={`text-xs text-muted-foreground text-right ${
                                  prompt.length > 490 ? "text-red-500" : ""
                                }`}
                              >
                                {prompt.length}/500 characters
                              </p>
                            </div>

                            <Textarea
                              disabled={isLoading}
                              id="promptStyleTransferInput"
                              value={prompt}
                              onChange={(e) =>
                                setPrompt(e.target.value.substring(0, 500))
                              }
                              className="resize-none bg-background"
                              placeholder="Description to guide the style transfer..."
                              rows={3}
                              maxLength={500}
                            />
                          </div>
                        </div>

                        {/* Negative Prompt for Style Transfer - placed right after the prompt */}
                        <div className="col-span-2">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Negative Prompt</Label>
                              <p className="text-xs text-muted-foreground text-right">
                                {negativePrompt.length}/200 characters
                              </p>
                            </div>
                            <Textarea
                              disabled={isLoading}
                              value={negativePrompt}
                              onChange={handleNegativePromptChange}
                              className="resize-none bg-background"
                              placeholder="Elements to exclude from generation..."
                              rows={2}
                              maxLength={200}
                            />
                          </div>
                        </div>

                        {/* Style Mode and Seed in a flex row */}
                        <div className="col-span-2">
                          <div className="flex flex-row gap-4">
                            <div className="flex-1 space-y-2 -mt-1">
                              <Label className="text-sm">Style Mode</Label>
                              <Select
                                disabled={isLoading}
                                value={styleMode}
                                onValueChange={handleStyleModeChange}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select style mode" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="auto">Auto</SelectItem>
                                  <SelectItem value="balanced">
                                    Balanced
                                  </SelectItem>
                                  <SelectItem value="content">
                                    Content-focused
                                  </SelectItem>
                                  <SelectItem value="style">
                                    Style-focused
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center">
                                <Label className="text-sm">Seed</Label>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="ml-2">
                                      <HelpCircle className="w-4 h-4 text-slate-500" />
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    Unique number for design variation. Change
                                    it to get a new result with the same
                                    settings.
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                              <div className="relative">
                                <Input
                                  type="text"
                                  value={seed.toString()}
                                  onChange={handleSeedChange}
                                  className="w-full pr-10"
                                  placeholder="453463"
                                  disabled={isLoading}
                                />
                                <button
                                  onClick={handleRandomSeed}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                                  type="button"
                                >
                                  <Shuffle className="w-4 h-4 text-slate-500" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {designType === "virtual-staging" && (
                      <>
                        <div className="col-span-2">
                          <div className="space-y-2">
                            <Label className="text-sm">Reference Image</Label>
                            <div
                              className="rounded-lg border border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors bg-background duration-0 upload-image"
                              onDragOver={handleDragOver}
                              onDrop={handleReferenceImageDrop}
                            >
                              <input
                                type="file"
                                id="referenceImageInput"
                                className="hidden"
                                accept="image/jpeg,image/jpg,image/png,image/gif"
                                onChange={handleReferenceFileInputChange}
                              />
                              {!referenceImageUrl && (
                                <label
                                  htmlFor="referenceImageInput"
                                  className="flex flex-col items-center gap-2 py-8 cursor-pointer"
                                >
                                  <UploadIcon className="w-6 h-6 text-slate-400 dark:text-muted-foreground" />
                                  <p className="text-sm text-slate-400 dark:text-muted-foreground">
                                    Upload Reference Image for Styling
                                    Inspiration
                                  </p>
                                </label>
                              )}
                              {referenceImageUrl && (
                                <div className="relative">
                                  <button
                                    onClick={handleResetReferenceImage}
                                    className="absolute top-2 right-2 p-1 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                  <img
                                    src={referenceImageUrl}
                                    alt="Reference Preview"
                                    className="w-full object-fit rounded-lg"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <div className="space-y-2">
                            <Label className="text-sm">Room Type</Label>
                            <Select
                              disabled={isLoading}
                              value={roomType}
                              onValueChange={handleRoomTypeChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select room type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="living room">
                                  Living Room
                                </SelectItem>
                                <SelectItem value="bedroom">Bedroom</SelectItem>
                                <SelectItem value="kitchen">Kitchen</SelectItem>
                                <SelectItem value="bathroom">
                                  Bathroom
                                </SelectItem>
                                <SelectItem value="dining room">
                                  Dining Room
                                </SelectItem>
                                <SelectItem value="office">Office</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <div className="space-y-2">
                            <Label className="text-sm">Room Style</Label>
                            <Select
                              disabled={isLoading}
                              value={roomStyle}
                              onValueChange={handleRoomStyleChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select room style" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="modern">Modern</SelectItem>
                                <SelectItem value="traditional">
                                  Traditional
                                </SelectItem>
                                <SelectItem value="minimalist">
                                  Minimalist
                                </SelectItem>
                                <SelectItem value="industrial">
                                  Industrial
                                </SelectItem>
                                <SelectItem value="scandinavian">
                                  Scandinavian
                                </SelectItem>
                                <SelectItem value="bohemian">
                                  Bohemian
                                </SelectItem>
                                <SelectItem value="mid-century">
                                  Mid-Century
                                </SelectItem>
                                <SelectItem value="coastal">Coastal</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Negative Prompt for Virtual Staging */}
                        <div className="col-span-2">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Negative Prompt</Label>
                              <p className="text-xs text-muted-foreground text-right">
                                {negativePrompt.length}/200 characters
                              </p>
                            </div>
                            <Textarea
                              disabled={isLoading}
                              value={negativePrompt}
                              onChange={handleNegativePromptChange}
                              className="resize-none bg-background"
                              placeholder="Elements to exclude from generation..."
                              rows={2}
                              maxLength={200}
                            />
                          </div>
                        </div>

                        <div className="col-span-2">
                          <div className="space-y-2">
                            <Label className="text-sm">
                              Processing Scenario
                            </Label>
                            <div className="flex items-center space-x-4 mt-2">
                              <div className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  id="precise-scenario"
                                  name="scenario"
                                  value="precise"
                                  checked={scenario === "precise"}
                                  onChange={() =>
                                    handleScenarioChange("precise")
                                  }
                                  disabled={isLoading}
                                  className="h-4 w-4"
                                />
                                <label
                                  htmlFor="precise-scenario"
                                  className="text-sm"
                                >
                                  Precise
                                </label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  id="creative-scenario"
                                  name="scenario"
                                  value="creative"
                                  checked={scenario === "creative"}
                                  onChange={() =>
                                    handleScenarioChange("creative")
                                  }
                                  disabled={isLoading}
                                  className="h-4 w-4"
                                />
                                <label
                                  htmlFor="creative-scenario"
                                  className="text-sm"
                                >
                                  Creative
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <Button
            type="submit"
            className="w-full font-semibold design-button"
            disabled={isLoading}
          >
            {isLoading ? "Please wait..." : "Process Design"}
          </Button>
        </form>
      </div>
    </div>
  );
}
