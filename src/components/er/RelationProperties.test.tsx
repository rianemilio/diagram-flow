// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { RelationProperties } from "./RelationProperties";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { emptyDoc } from "../../types/doc";
import { layoutDiagram } from "../../dsl/layout";
import { parseEr } from "../../dsl/er/parser";

afterEach(cleanup);

describe("RelationProperties", () => {
  it("opens for a relationship to a table that is only named, not declared", async () => {
    const { nodes, edges } = await layoutDiagram(
      parseEr("users { id string pk }\nusers.id < posts.user_id").diagram,
    );
    useDiagramStore
      .getState()
      .loadDoc({ ...emptyDoc(), diagramType: "er", nodes, edges });

    render(<RelationProperties edge={edges[0]} />);
    expect(screen.getByText("Cardinalidade")).toBeTruthy();
    expect(screen.getByText("Coluna de destino")).toBeTruthy();
  });
});
