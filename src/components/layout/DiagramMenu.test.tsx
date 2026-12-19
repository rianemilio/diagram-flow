// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DiagramMenu } from "./DiagramMenu";
import { useLibrary } from "../../hooks/useLibrary";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { emptyDoc } from "../../types/doc";

const editorSource = () => useDiagramStore.getState().source;
const toggle = () => fireEvent.click(screen.getByTitle("Meus diagramas"));

beforeEach(() => {
  useDiagramStore.getState().loadDoc({ ...emptyDoc(), source: "A > B" });
  useLibrary.setState({
    entries: [
      { id: "first", name: "Diagrama 1" },
      { id: "second", name: "Pagamentos" },
    ],
    activeId: "first",
    docs: { second: { ...emptyDoc(), source: "X > Y" } },
  });
  render(<DiagramMenu />);
});
afterEach(cleanup);

describe("DiagramMenu", () => {
  it("switches to another diagram and shows its name", () => {
    toggle();
    fireEvent.click(screen.getByText("Pagamentos"));
    expect(editorSource()).toBe("X > Y");
    expect(screen.getByTitle("Meus diagramas").textContent).toBe("Pagamentos");
    expect(screen.queryByText("Novo diagrama")).toBeNull();
  });

  it("creates a new empty diagram", () => {
    toggle();
    fireEvent.click(screen.getByText("Novo diagrama"));
    expect(screen.getByTitle("Meus diagramas").textContent).toBe("Diagrama 2");
    expect(editorSource()).toBe("");
  });

  it("creates a diagram from a template, in code mode", () => {
    toggle();
    fireEvent.click(screen.getByText("Novo a partir de template"));
    fireEvent.click(screen.getByText("Fluxo de login"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTitle("Meus diagramas").textContent).toBe(
      "Fluxo de login",
    );
    expect(useDiagramStore.getState()).toMatchObject({
      mode: "code",
      diagramType: "flowchart",
    });
    expect(editorSource()).toContain("Valid?");
  });
});
