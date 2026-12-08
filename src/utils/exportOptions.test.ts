import { describe, expect, it } from "vitest";
import { exportFileName, imageOptions } from "./exportOptions";

const bounds = { x: 100, y: 50, width: 200, height: 100 };

describe("imageOptions", () => {
  it("frames the bounds with padding at the chosen scale", () => {
    const options = imageOptions(
      bounds,
      { transparent: false, scale: 3 },
      "#fff",
    );
    expect(options).toMatchObject({
      backgroundColor: "#fff",
      width: 280,
      height: 180,
      pixelRatio: 3,
    });
    expect(options.style.transform).toBe("translate(-60px, -10px) scale(1)");
  });

  it("leaves the background out when transparent", () => {
    const options = imageOptions(
      bounds,
      { transparent: true, scale: 1 },
      "#fff",
    );
    expect(options.backgroundColor).toBeUndefined();
  });
});

describe("exportFileName", () => {
  it("names the file after the title", () => {
    expect(exportFileName("Serviço de Checkout!", "svg")).toBe(
      "servico-de-checkout.svg",
    );
  });

  it("falls back to a generic name", () => {
    expect(exportFileName(undefined, "png")).toBe("diagram.png");
    expect(exportFileName("???", "png")).toBe("diagram.png");
  });
});
