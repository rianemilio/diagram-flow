// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CodePanel } from "./CodePanel";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { emptyDoc } from "../../types/doc";

const SOURCE = "A > B\nB > C\n}\nC > D";

const renderPanel = (errors: { line: number; message: string }[]) => {
  useDiagramStore.getState().loadDoc({ ...emptyDoc(), source: SOURCE });
  const { container } = render(<CodePanel errors={errors} />);
  return container;
};

afterEach(cleanup);

describe("CodePanel", () => {
  it("says so when the code has no errors", () => {
    renderPanel([]);
    expect(screen.getByText("Sem erros")).toBeTruthy();
  });

  it("names the first error and counts the rest", () => {
    renderPanel([
      { line: 3, message: "Unexpected }" },
      { line: 4, message: "Other" },
    ]);
    expect(screen.getByRole("button", { name: /Linha 3/ }).textContent).toBe(
      "Linha 3: Unexpected } (+1)",
    );
  });

  it("moves the cursor to the error's line when clicked", () => {
    const container = renderPanel([{ line: 3, message: "Unexpected }" }]);
    fireEvent.click(screen.getByRole("button", { name: /Linha 3/ }));
    const active = container.querySelector(".cm-activeLine");
    expect(active?.textContent).toBe("}");
  });
});
