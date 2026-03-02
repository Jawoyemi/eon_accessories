import { useState, useEffect } from "react";

export default function LandingProductCarousel({ products, interval = 2200 }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!products || products.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex(prev =>
        prev === products.length - 1 ? 0 : prev + 1
      );
    }, interval);
    return () => clearInterval(timer);
  }, [products, interval]);

  return (
    <div className="relative w-full flex justify-center items-center h-80 overflow-hidden">
      {products.map((product, i) => {
        let translate = "translate-x-full opacity-0 z-10";
        if (i === activeIndex) {
          translate = "translate-x-0 opacity-100 z-20";
        } else if (
          i === (activeIndex === 0 ? products.length - 1 : activeIndex - 1)
        ) {
          translate = "-translate-x-full opacity-0 z-10";
        }
        return (
          <div
            key={product.id}
            className={`absolute top-0 left-0 w-full h-full transition-all duration-500 ease-in-out ${translate}`}
            style={{ pointerEvents: i === activeIndex ? "auto" : "none" }}
          >
            <div className="flex justify-center items-center h-full">
              {/* Only display the image, no card! */}
              <img
                src={product.image}
                alt={product.name}
                style={{
                  height: "320px",
                  width: "auto",
                  objectFit: "contain",
                  border: "none",
                  boxShadow: "none",
                  background: "none",
                  imageRendering: "high-quality"
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
