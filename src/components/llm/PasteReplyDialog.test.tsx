// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PasteReplyDialog } from "./PasteReplyDialog";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useLibrary } from "../../hooks/useLibrary";
import { emptyDoc } from "../../types/doc";

const onClose = vi.fn();
const paste = (text: string) =>
  fireEvent.change(screen.getByRole("textbox"), { target: { value: text } });
const names = () => useLibrary.getState().entries.map((e) => e.name);

beforeEach(() => {
  vi.clearAllMocks();
  useDiagramStore.getState().loadDoc({ ...emptyDoc(), source: "Old > One" });
  useLibrary.setState({
    entries: [{ id: "first", name: "Diagrama 1" }],
    activeId: "first",
    docs: {},
  });
  render(<PasteReplyDialog onClose={onClose} />);
});
afterEach(cleanup);

describe("PasteReplyDialog", () => {
  it("replaces the open diagram with the reply's code", () => {
    paste("Sure:\n```\nUser > API\n```");
    expect(screen.getByText("Código válido.")).toBeTruthy();
    fireEvent.click(screen.getByText("Substituir o atual"));
    const { source, mode } = useDiagramStore.getState();
    expect(source).toBe("User > API");
    expect(mode).toBe("code");
    expect(names()).toEqual(["Diagrama 1"]);
    expect(onClose).toHaveBeenCalledOnce();
    useDiagramStore.getState().undo();
    expect(useDiagramStore.getState().source).toBe("Old > One");
  });

  it("opens the reply as a new diagram, keeping the open one", () => {
    paste("activate API\nUser > API: login");
    fireEvent.click(screen.getByText("Criar diagrama novo"));
    expect(names()).toEqual(["Diagrama 1", "Diagrama 2"]);
    expect(useDiagramStore.getState().diagramType).toBe("sequence");
    expect(useLibrary.getState().docs.first.source).toBe("Old > One");
  });

  it("names a new diagram after its title", () => {
    paste("title Loja\nUser > API");
    fireEvent.click(screen.getByText("Criar diagrama novo"));
    expect(names()).toEqual(["Diagrama 1", "Loja"]);
  });

  it("does not repeat the name of a saved diagram", () => {
    useLibrary.setState({ entries: [{ id: "first", name: "Loja" }] });
    paste("title Loja\nUser > API");
    fireEvent.click(screen.getByText("Criar diagrama novo"));
    expect(names()).toEqual(["Loja", "Loja (cópia)"]);
  });

  it("points out syntax errors", () => {
    paste("G {\n  A > B");
    expect(screen.getByText(/erro\(s\) de sintaxe/)).toBeTruthy();
  });

  it("cannot apply an empty reply", () => {
    const replace = screen.getByText("Substituir o atual");
    expect((replace as HTMLButtonElement).disabled).toBe(true);
  });
});
