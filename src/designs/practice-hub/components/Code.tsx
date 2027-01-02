type Kind = "comment" | "text" | "word" | "number" | "call" | "plain";

/* A small colour pass for short examples. The first rule that matches wins. The colours are the ones in Ask ResKit. */
const rules: [Kind, RegExp][] = [
  ["comment", /\/\/.*/y],
  ["text", /"[^"]*"/y],
  ["word", /\b(?:function|return|const|let|if|else|type|typeof|export|default|instanceof|true|false|null|undefined)\b|<\/?[A-Za-z]\w*(?=[\s/>])|\/>/y],
  ["number", /\b\d+(?:\.\d+)?\b/y],
  ["call", /[A-Za-z_$][\w$]*(?=\()/y],
  ["plain", /[A-Za-z_$][\w$]*|\s+|[^]/y],
];

function pieces(line: string) {
  const found: { kind: Kind; text: string }[] = [];
  for (let at = 0; at < line.length;) {
    for (const [kind, rule] of rules) {
      rule.lastIndex = at;
      const text = rule.exec(line)?.[0];
      if (!text) continue;
      found.push({ kind, text });
      at += text.length;
      break;
    }
  }
  return found;
}

export const CodeLine = ({ text }: { text: string }) => <>{pieces(text).map(({ kind, text: part }, i) => (kind === "plain" ? part : <span key={i} data-code={kind}>{part}</span>))}</>;
