import { useCallback } from "react";
import { toBlob, toPng, toSvg } from "html-to-image";
import { useDiagramBounds } from "./useDiagramBounds";
import { useDiagramStore } from "./useDiagramStore";
import { useExportSettings } from "./useExportSettings";
import { parse } from "../dsl/parser";
import { toDsl } from "../dsl/serializer";
import { exportFileName, imageOptions } from "../utils/exportOptions";

const download = (href: string, name: string) => {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
};

// The code as the user would write it: the editor's text in code mode,
// or the code generated from the canvas in freeform.
function currentCode() {
  const { mode, source, nodes, edges, style } = useDiagramStore.getState();
  return mode === "code" ? source : toDsl(nodes, edges, style);
}

const fileName = (extension: string) =>
  exportFileName(parse(currentCode()).diagram.title, extension);

export function useExport() {
  const getBounds = useDiagramBounds();

  // Renders the whole diagram, not just the visible viewport.
  const target = useCallback(() => {
    const bounds = getBounds();
    const element = document.querySelector<HTMLElement>(
      ".react-flow__viewport",
    );
    if (!bounds || !element) return null;
    const background = getComputedStyle(element).getPropertyValue(
      "--color-canvas",
    );
    const settings = useExportSettings.getState();
    return { element, options: imageOptions(bounds, settings, background) };
  }, [getBounds]);

  const downloadPng = useCallback(async () => {
    const t = target();
    if (t) download(await toPng(t.element, t.options), fileName("png"));
  }, [target]);

  const downloadSvg = useCallback(async () => {
    const t = target();
    if (t) download(await toSvg(t.element, t.options), fileName("svg"));
  }, [target]);

  const copyPng = useCallback(async () => {
    const t = target();
    const blob = t && (await toBlob(t.element, t.options));
    if (blob)
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
  }, [target]);

  const downloadCode = useCallback(() => {
    const blob = new Blob([currentCode()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    download(url, fileName("txt"));
    // Freed after the click has handed the file to the browser.
    setTimeout(() => URL.revokeObjectURL(url));
  }, []);

  return { downloadPng, downloadSvg, copyPng, downloadCode };
}
