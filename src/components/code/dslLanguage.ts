import {
  HighlightStyle,
  StreamLanguage,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";

const KEYWORD =
  /^(title|legend|direction|connectorStyle|colorMode|styleMode|typeface|textSize|layout|wrap|activate|deactivate|autoNumber|loop|alt|opt|par|break)\b/i;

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
  { tag: tags.comment, color: "var(--color-fg-subtle)", fontStyle: "italic" },
  { tag: tags.string, color: "var(--color-syntax-string)" },
  { tag: tags.keyword, color: "var(--color-syntax-keyword)" },
  { tag: tags.propertyName, color: "var(--color-syntax-property)" },
  { tag: tags.atom, color: "var(--color-syntax-atom)" },
  {
    tag: tags.operator,
    color: "var(--color-syntax-operator)",
    fontWeight: "bold",
  },
  { tag: [tags.brace, tags.squareBracket], color: "var(--color-fg-subtle)" },
]);

export const dslSupport = [dsl, syntaxHighlighting(highlight)];
