import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface GuidelineProps {
  title: string;
  bestPractices: string[];
  avoid: string[];
}

const guidelines: Record<"interior" | "exterior", GuidelineProps> = {
  exterior: {
    title: "Exterior Image Guidelines",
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
    bestPractices: [
      "Upload files in **.png, .jpeg, or .svg** formats to ensure compatibility and quality.",
      "Ensure the **primary subject** takes up at least **80% of the frame** for clearer, more detailed results.",
      "Provide images with **clear indications of interior textures and materials** where applicable.",
      "Include **scene-setting elements** such as **furniture layouts** and **specific design features** to guide generation.",
    ],
    avoid: [
      "Submitting **.gif, .pdf, or other non-compatible file types**, as they will not be processed correctly.",
      "Using **overly zoomed-out images**, which reduce interior detail accuracy.",
      "Leaving **key areas blank or untextured**, as this impacts the quality of the generated output.",
    ],
  },
};

interface DesignGuidelinesDialogProps {
  type: "interior" | "exterior";
  trigger?: React.ReactNode;
}

export function DesignGuidelinesDialog({
  type,
  trigger,
}: DesignGuidelinesDialogProps) {
  const guideline = guidelines[type];

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <p className="text-sm text-muted-foreground underline cursor-pointer hover:text-primary">
            Image Guidelines
          </p>
        )}
      </DialogTrigger>
      <DialogContent className="w-[90%] rounded-lg max-w-4xl ">
        <DialogHeader>
          <DialogTitle>{guideline.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-green-600 dark:text-green-500 flex items-center gap-2">
              <span className="text-lg">✅</span> Best Practices
            </h3>
            <ul className="space-y-3">
              {guideline.bestPractices.map((practice, index) => (
                <li
                  key={index}
                  className={cn(
                    "leading-relaxed",
                    "before:content-['•'] before:mr-2 before:text-muted-foreground"
                  )}
                  dangerouslySetInnerHTML={{
                    __html: practice.replace(
                      /\*\*(.*?)\*\*/g,
                      '<strong class="font-semibold">$1</strong>'
                    ),
                  }}
                />
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold text-red-600 dark:text-red-500 flex items-center gap-2">
              <span className="text-lg">❌</span> Avoid
            </h3>
            <ul className="space-y-3">
              {guideline.avoid.map((item, index) => (
                <li
                  key={index}
                  className={cn(
                    "leading-relaxed",
                    "before:content-['•'] before:mr-2 before:text-muted-foreground"
                  )}
                  dangerouslySetInnerHTML={{
                    __html: item.replace(
                      /\*\*(.*?)\*\*/g,
                      '<strong class="font-semibold">$1</strong>'
                    ),
                  }}
                />
              ))}
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
