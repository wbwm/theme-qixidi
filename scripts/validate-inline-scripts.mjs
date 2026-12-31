// Validate the inline theme scripts after compactInlineJs()
import { readFileSync } from "node:fs";

const src = readFileSync("src/components/ThemeScripts.ts", "utf8");

function compactInlineJs(source) {
  let out = "";
  let i = 0;
  let pendingSpace = false;
  const isWord = (c) => /[A-Za-z0-9_$]/.test(c);
  while (i < source.length) {
    const ch = source.charAt(i);
    if (ch === '"' || ch === "'" || ch === "`") {
      pendingSpace = false;
      const quote = ch;
      out += source.charAt(i++);
      while (i < source.length) {
        const c = source.charAt(i++);
        out += c;
        if (c === "\\" && i < source.length) out += source.charAt(i++);
        else if (c === quote) break;
      }
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      i += 2;
      while (i < source.length && source[i] !== "\n") i++;
      pendingSpace = true;
      continue;
    }
    if (ch <= " ") {
      pendingSpace = true;
      i++;
      continue;
    }
    if (ch === "}" && out[out.length - 1] === ";") out = out.slice(0, -1);
    if (pendingSpace) {
      const prev = out[out.length - 1] ?? "";
      if ((isWord(prev) && isWord(ch)) || (prev === ch && (ch === "+" || ch === "-"))) out += " ";
      pendingSpace = false;
    }
    out += ch;
    i++;
  }
  return out;
}

function grab(name) {
  const marker = "export const " + name + " = compactInlineJs(`";
  const i = src.indexOf(marker);
  if (i < 0) throw new Error("not found: " + name);
  const start = i + marker.length;
  let j = start;
  while (j < src.length) {
    if (src[j] === "\\") { j += 2; continue; }
    if (src[j] === "`") break;
    j++;
  }
  const raw = src.slice(start, j);
  // Emulate JS template-literal escape evaluation so validation matches runtime output
  const unescaped = raw.replace(/\\([\s\S])/g, (_, c) =>
    c === "n" ? "\n" : c === "r" ? "\r" : c === "t" ? "\t" : c === "b" ? "\b" : c === "f" ? "\f" : c === "v" ? "\v" : c === "0" ? "\0" : c,
  );
  return compactInlineJs(unescaped);
}

for (const name of ["HEAD_QIXIDI_SCRIPT", "BODY_ENHANCE_SCRIPT", "BODY_ENTRY_SCRIPT", "BODY_MOMENT_COMMENTS_SCRIPT"]) {
  const code = grab(name);
  try {
    new Function(code);
    console.log(name, "OK", code.length, "chars");
  } catch (err) {
    console.log(name, "FAIL", err.message);
    process.exitCode = 1;
  }
}
