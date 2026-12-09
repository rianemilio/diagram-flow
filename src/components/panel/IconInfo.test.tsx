// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { IconInfo } from "./IconInfo";

afterEach(cleanup);

describe("IconInfo", () => {
  it("names a cloud icon and its slug", () => {
    render(<IconInfo icon="aws-dynamodb" />);
    expect(screen.getByText("Amazon DynamoDB")).toBeTruthy();
    expect(screen.getByText("aws-dynamodb")).toBeTruthy();
  });

  it("writes a generic icon by its code slug", () => {
    render(<IconInfo icon="FaUser" />);
    expect(screen.getByText("user")).toBeTruthy();
  });

  it("flags an icon the app does not know", () => {
    render(<IconInfo icon="aws-nope" />);
    expect(screen.getByText("Ícone desconhecido")).toBeTruthy();
  });
});
