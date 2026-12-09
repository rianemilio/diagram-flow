import type { Node } from "@xyflow/react";
import type { SeqMessageData } from "../../types/sequence";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { colorToName } from "../../dsl/colors";
import {
  removeLines,
  setMessageLabel,
  setMessageStyle,
} from "../../dsl/sequence/edit";
import { PanelFrame } from "../panel/PanelFrame";
import { ARROWS, LINES } from "../panel/connectionOptions";
import { ColorSwatches, Field, OptionGroup, TextField } from "../panel/fields";

const edit = (change: (source: string) => string) => {
  const { source, editSource } = useDiagramStore.getState();
  editSource(change(source));
};

// A message's properties; each change rewrites its line in the code.
export function MessageProperties({
  message,
}: {
  message: Node<SeqMessageData, "seqMessage">;
}) {
  const { line, text = "", arrow, dashed, color } = message.data;
  return (
    <PanelFrame
      title="Mensagem"
      onDelete={() => edit((code) => removeLines(code, [line]))}
    >
      <Field label="Rótulo">
        <TextField
          key={`${line}:${text}`}
          value={text}
          placeholder="Ex.: POST /login"
          onCommit={(label) =>
            edit((code) => setMessageLabel(code, line, label))
          }
        />
      </Field>
      <Field label="Seta">
        <OptionGroup
          options={ARROWS}
          value={arrow}
          onChange={(next) =>
            edit((code) => setMessageStyle(code, line, { arrow: next }))
          }
        />
      </Field>
      <Field label="Linha">
        <OptionGroup
          options={[...LINES]}
          value={dashed ? "dashed" : "solid"}
          onChange={(next) =>
            edit((code) =>
              setMessageStyle(code, line, { dashed: next === "dashed" }),
            )
          }
        />
      </Field>
      <Field label="Cor">
        <ColorSwatches
          allowDefault
          value={color}
          onChange={(next) =>
            edit((code) =>
              setMessageStyle(code, line, {
                color: next && colorToName(next),
              }),
            )
          }
        />
      </Field>
    </PanelFrame>
  );
}
