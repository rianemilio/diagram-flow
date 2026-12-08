import {
  HighlightStyle,
  StreamLanguage,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";

const KEYWORD =
  /^(title|legend|direction|connectorStyle|colorMode|styleMode|typeface|textSize|layout|wrap)\b/i;

type State = { inProps: boolean };

// Token-level highlighting only; the parser reports real errors.
const dsl = StreamLanguage.define<State>({
  startState: () => ({ inProps: false }),
  token(stream, state) {
    if (stream.eatSpace()) return null;
    if (stream.match("//")) {
      stream.skipToEnd();
      return "comment";
    }
    if (stream.match(/^"[^"]*"?/)) return "string";
    if (stream.sol() && stream.match(KEYWORD)) return "keyword";
    if (stream.eat("[")) {
      state.inProps = true;
      return "bracket";
    }
    if (stream.eat("]")) {
      state.inProps = false;
      return "bracket";
    }
    if (state.inProps) {
      if (stream.match(/^[\w-]+(?=\s*:)/)) return "propertyName";
      if (stream.match(/^[^,\]"]+/)) return "atom";
      stream.next();
      return null;
    }
    if (stream.match(/^(<-->|<--|-->|<>|--|>|<)/) || stream.match(/^-(?=\s)/))
      return "operator";
    if (stream.eat(/[{}]/)) return "brace";
    if (stream.eat(":")) return "punctuation";
    stream.next();
    return null;
  },
});

const highlight = HighlightStyle.define([
  { tag: tags.comment, color: "#6b7280", fontStyle: "italic" },
  { tag: tags.string, color: "#a5d6a7" },
  { tag: tags.keyword, color: "#c084fc" },
  { tag: tags.propertyName, color: "#7dd3fc" },
  { tag: tags.atom, color: "#fcd34d" },
  { tag: tags.operator, color: "#f472b6", fontWeight: "bold" },
  { tag: [tags.brace, tags.squareBracket], color: "#9ca3af" },
]);

export const dslSupport = [dsl, syntaxHighlighting(highlight)];
