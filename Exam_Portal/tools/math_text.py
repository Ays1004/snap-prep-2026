#!/usr/bin/env python3
"""Convert common LaTeX fragments to readable plain text.

Used when importing/cleaning question banks so the portal never shows raw
\\(\\frac{...}\\) markup in stems or options. The JavaScript reader has a
matching converter for Markdown documents.
"""
from __future__ import annotations

import re

COMMANDS = {
    "times": "×", "div": "÷", "pm": "±", "cdot": "·", "approx": "≈",
    "ne": "≠", "le": "≤", "ge": "≥", "pi": "π", "theta": "θ",
    "alpha": "α", "beta": "β", "Sigma": "Σ", "Delta": "Δ", "circ": "°",
    "log": "log", "sin": "sin", "cos": "cos", "tan": "tan", "cot": "cot",
    "sec": "sec", "csc": "csc", "Rightarrow": "⇒", "iff": "⇔",
    "quad": " ", "qquad": "  ",
}
ESCAPED = {
    "%": "%", "$": "$", "_": "_", "&": "&", "#": "#", "{": "{", "}": "}",
    " ": " ", ",": " ", ";": " ", ":": " ", "!": " ",
}


def _read_group(s: str, i: int) -> tuple[str, int]:
    """Read a balanced {...} group starting at/after i."""
    while i < len(s) and s[i].isspace():
        i += 1
    if i >= len(s) or s[i] != "{":
        return "", i
    depth = 0
    start = i + 1
    j = i
    while j < len(s):
        if s[j] == "{":
            depth += 1
        elif s[j] == "}":
            depth -= 1
            if depth == 0:
                return s[start:j], j + 1
        j += 1
    return s[start:], len(s)


def _read_bracket(s: str, i: int) -> tuple[str, int]:
    while i < len(s) and s[i].isspace():
        i += 1
    if i >= len(s) or s[i] != "[":
        return "", i
    end = s.find("]", i + 1)
    if end < 0:
        return "", i
    return s[i + 1:end], end + 1


def _wrap_frac(x: str) -> str:
    x = x.strip()
    if not x:
        return ""
    if any(ch in x for ch in "+-=/") and not (x.startswith("(") and x.endswith(")")):
        return "(" + x + ")"
    return x


def _format_frac(num: str, den: str) -> str:
    num, den = _wrap_frac(num), _wrap_frac(den)
    if not den:
        return num
    return f"{num}/{den}"


def math_to_text(s: str) -> str:
    if not s:
        return ""
    out: list[str] = []
    i = 0
    while i < len(s):
        if s.startswith("\\frac", i) or s.startswith("\\dfrac", i) or s.startswith("\\tfrac", i):
            cmd_len = 5 if s.startswith("\\frac", i) else 6
            j = i + cmd_len
            num, j = _read_group(s, j)
            den, j = _read_group(s, j)
            out.append(_format_frac(math_to_text(num), math_to_text(den)))
            i = j
            continue
        if s.startswith("\\sqrt", i):
            j = i + 5
            index = ""
            if j < len(s) and s[j] == "[":
                index, j = _read_bracket(s, j)
            body, j = _read_group(s, j)
            content = math_to_text(body)
            out.append(("√[" + index + "](" + content + ")") if index else ("√(" + content + ")"))
            i = j
            continue
        if s.startswith("\\overline", i):
            body, j = _read_group(s, i + 9)
            content = math_to_text(body)
            out.append("".join(ch + "\u0305" for ch in content))
            i = j
            continue
        if s.startswith("\\text", i) or s.startswith("\\mathrm", i) or s.startswith("\\mathbf", i) or s.startswith("\\operatorname", i):
            cmd_len = len(s[i:].split("{", 1)[0])
            body, j = _read_group(s, i + cmd_len)
            out.append(math_to_text(body))
            i = j
            continue
        if s.startswith("\\left", i) or s.startswith("\\right", i):
            i += 5 if s.startswith("\\left", i) else 6
            continue
        if s.startswith("\\(", i) or s.startswith("\\)", i) or s.startswith("\\[", i) or s.startswith("\\]", i):
            i += 2
            continue
        if s[i] == "\\":
            if i + 1 < len(s) and s[i + 1] == "\\":
                out.append("\n")
                i += 2
                continue
            m = re.match(r"\\([a-zA-Z]+)", s[i:])
            if m:
                cmd = m.group(1)
                i += len(cmd) + 1
                if cmd in COMMANDS:
                    out.append(COMMANDS[cmd])
                # Unknown commands are dropped rather than shown raw.
                continue
            if i + 1 < len(s):
                c = s[i + 1]
                out.append(ESCAPED.get(c, c))
                i += 2
                continue
            i += 1
            continue
        if s[i] in "$":
            i += 1
            continue
        out.append(s[i])
        i += 1
    text = "".join(out).replace("{", "").replace("}", "").replace("\u00a0", " ")
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text
