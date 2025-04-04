import { useEffect, useRef } from "react";

const ConstellationCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas dimensions to exceed the viewport
    const width = (canvas.width = window.innerWidth + 1000); // Extra padding on both sides
    const height = (canvas.height = window.innerHeight + 1000);

    // Generate random nodes (stars)
    const numStars = 35; // Increased for a more spread-out look
    const stars = Array.from({ length: numStars }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
    }));

    // Function to find the nearest neighbors for a star
    const findNearestNeighbors = (
      star: { x: number; y: number },
      allStars: { x: number; y: number }[],
      numNeighbors: number
    ) => {
      return allStars
        .map((otherStar, index) => ({
          index,
          distance: Math.sqrt(
            (star.x - otherStar.x) ** 2 + (star.y - otherStar.y) ** 2
          ),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(1, numNeighbors + 2) // Skip the first one (itself), take the closest numNeighbors
        .map((item) => item.index);
    };

    // Function to get theme-aware colors
    const getThemeColors = () => {
      const isDark = document.documentElement.classList.contains("dark");
      return {
        nodeColor: isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.3)",
        lineColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)",
      };
    };

    // Draw function
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const { nodeColor, lineColor } = getThemeColors();

      // Draw nodes (stars)
      ctx.fillStyle = nodeColor;
      stars.forEach(({ x, y }) => {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 3); // Smaller nodes
        ctx.fill();
      });

      // Draw lines between each star and its nearest neighbors
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;

      const connectedPairs = new Set<string>(); // To avoid drawing the same line twice

      stars.forEach((star, i) => {
        // Find the 2 closest neighbors for each star
        const nearestIndices = findNearestNeighbors(star, stars, 2);

        nearestIndices.forEach((j) => {
          // Create a unique key for the pair to avoid duplicates (e.g., "0-1" and "1-0" are the same)
          const pairKey = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (!connectedPairs.has(pairKey)) {
            connectedPairs.add(pairKey);
            ctx.beginPath();
            ctx.moveTo(star.x, star.y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.stroke();
          }
        });
      });
    }

    // Initial draw
    draw();

    // Handle theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "class"
        ) {
          draw();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Handle resize
    window.addEventListener("resize", draw);

    return () => {
      window.removeEventListener("resize", draw);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <canvas
        ref={canvasRef}
        className="absolute top-[-500px] left-[-500px]" // Offset to account for the extra padding
      />
    </div>
  );
};

export default ConstellationCanvas;
