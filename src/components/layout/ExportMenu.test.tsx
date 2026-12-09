// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ExportMenu } from "./ExportMenu";
import { useExportSettings } from "../../hooks/useExportSettings";

const actions = vi.hoisted(() => ({
  downloadPng: vi.fn(),
  downloadSvg: vi.fn(),
  copyPng: vi.fn(() => Promise.resolve()),
  downloadCode: vi.fn(),
}));
// The real hook draws the canvas into an image, which needs React Flow.
vi.mock("../../hooks/useExport", () => ({ useExport: () => actions }));

const openMenu = () => fireEvent.click(screen.getByText("Exportar"));

beforeEach(() => {
  vi.clearAllMocks();
  useExportSettings.setState({ transparent: false, scale: 2 });
  render(<ExportMenu />);
});
afterEach(cleanup);

describe("ExportMenu", () => {
  it("runs the chosen export and closes", () => {
    openMenu();
    fireEvent.click(screen.getByText("Baixar SVG"));
    expect(actions.downloadSvg).toHaveBeenCalledOnce();
    expect(screen.queryByText("Baixar PNG")).toBeNull();
  });

  it("confirms a copy on the button", async () => {
    openMenu();
    fireEvent.click(screen.getByText("Copiar PNG"));
    expect(actions.copyPng).toHaveBeenCalledOnce();
    expect(await screen.findByText("Copiado")).toBeTruthy();
  });

  it("saves the background and scale options", () => {
    openMenu();
    fireEvent.click(screen.getByLabelText("Fundo transparente"));
    fireEvent.click(screen.getByText("3x"));
    expect(useExportSettings.getState()).toMatchObject({
      transparent: true,
      scale: 3,
    });
  });
});
