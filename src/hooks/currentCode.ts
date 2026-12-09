import { useDiagramStore } from "./useDiagramStore";
import { codeOf } from "../dsl/importCode";
import { docOf } from "../types/doc";

export const currentCode = () => codeOf(docOf(useDiagramStore.getState()));
