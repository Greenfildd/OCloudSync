import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import cpp from "highlight.js/lib/languages/cpp";
import css from "highlight.js/lib/languages/css";
import go from "highlight.js/lib/languages/go";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import rust from "highlight.js/lib/languages/rust";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

const languages = { bash, cpp, css, go, java, javascript, json, python, rust, sql, typescript, xml, yaml };
for (const [name, grammar] of Object.entries(languages)) hljs.registerLanguage(name, grammar);

export function highlightUnlabeledCode(element: HTMLElement): void {
  for (const code of Array.from(element.querySelectorAll<HTMLElement>("pre > code"))) {
    if (code.childElementCount || code.matches(".ocloudsync-code, .nohighlight, .no-highlight") ||
        code.closest('[class*="language-"], [class*="lang-"]')) continue;
    const source = code.textContent ?? "";
    if (!source.trim() || source.length > 10_000) continue;
    const result = hljs.highlightAuto(source, Object.keys(languages));
    if (!result.language || result.relevance < 3 || result.relevance <= (result.secondBest?.relevance ?? 0)) continue;
    // The highlighter escapes the original text before adding token spans.
    const parsed = new DOMParser().parseFromString(result.value, "text/html");
    code.replaceChildren(...Array.from(parsed.body.childNodes));
    code.classList.add("ocloudsync-code");
  }
}
