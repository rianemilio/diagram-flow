// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { IconInfo } from "./IconInfo";

const onChange = vi.fn();
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("IconInfo", () => {
  it("names a cloud icon and its slug", () => {
    render(<IconInfo icon="aws-dynamodb" onChange={onChange} />);
    expect(screen.getByText("Amazon DynamoDB")).toBeTruthy();
    expect(screen.getByText("aws-dynamodb")).toBeTruthy();
  });

  it("writes a generic icon by its code slug", () => {
    render(<IconInfo icon="FaUser" onChange={onChange} />);
    expect(screen.getByText("user")).toBeTruthy();
  });

  it("flags an icon the app does not know", () => {
    render(<IconInfo icon="aws-nope" onChange={onChange} />);
    expect(screen.getByText("Ícone desconhecido")).toBeTruthy();
  });

  it("swaps the icon for one picked by search", () => {
    render(<IconInfo icon="aws-dynamodb" onChange={onChange} />);
    fireEvent.click(screen.getByText("Trocar"));
    fireEvent.change(screen.getByPlaceholderText("Buscar ícone..."), {
      target: { value: "lambda" },
    });
    fireEvent.click(screen.getByText("AWS Lambda"));
    expect(onChange).toHaveBeenCalledWith("aws-lambda");
    expect(screen.queryByPlaceholderText("Buscar ícone...")).toBeNull();
  });

  it("stores a generic icon by its id", () => {
    render(<IconInfo icon="aws-dynamodb" onChange={onChange} />);
    fireEvent.click(screen.getByText("Trocar"));
    fireEvent.change(screen.getByPlaceholderText("Buscar ícone..."), {
      target: { value: "Usuário" },
    });
    fireEvent.click(screen.getByText("Usuário"));
    expect(onChange).toHaveBeenCalledWith("FaUser");
  });
});
