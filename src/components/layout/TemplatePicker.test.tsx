// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TemplatePicker } from "./TemplatePicker";
import { TEMPLATES } from "../../dsl/templates";

afterEach(cleanup);

describe("TemplatePicker", () => {
  it("lists every template with what it shows and its type", () => {
    render(<TemplatePicker onPick={() => {}} onClose={() => {}} />);
    for (const { name, description } of TEMPLATES) {
      expect(screen.getByText(name)).toBeTruthy();
      expect(screen.getByText(description)).toBeTruthy();
    }
    expect(screen.getAllByText("ER")).toHaveLength(1);
    expect(screen.getAllByText("Fluxograma")).toHaveLength(2);
  });

  it("hands over the template that was clicked", () => {
    const onPick = vi.fn();
    render(<TemplatePicker onPick={onPick} onClose={() => {}} />);
    fireEvent.click(screen.getByText("API serverless"));
    expect(onPick).toHaveBeenCalledWith(
      expect.objectContaining({ name: "API serverless", type: "architecture" }),
    );
  });

  it("closes with Escape, the button or a click outside", () => {
    const onClose = vi.fn();
    const { container } = render(
      <TemplatePicker onPick={() => {}} onClose={onClose} />,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByTitle("Fechar (Esc)"));
    fireEvent.mouseDown(container.firstElementChild!);
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
