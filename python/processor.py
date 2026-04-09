from __future__ import annotations

import json
import os
import re
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

try:
    import requests
except ModuleNotFoundError:  # pragma: no cover
    requests = None

try:
    from docx import Document
    from docx.enum.section import WD_SECTION_START
    from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
    from docx.shared import Inches, Pt
except ModuleNotFoundError:  # pragma: no cover
    Document = None
    WD_SECTION_START = None
    WD_ALIGN_PARAGRAPH = None
    WD_BREAK = None
    Inches = Pt = None

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "google/gemma-3-4b-it"
CHAPTER_PATTERN = re.compile(r"^(chapter\s+([ivxlcdm]+|\d+|[a-z\-]+))$", re.I)

ROMAN_MAP = {
    "M": 1000,
    "CM": 900,
    "D": 500,
    "CD": 400,
    "C": 100,
    "XC": 90,
    "L": 50,
    "XL": 40,
    "X": 10,
    "IX": 9,
    "V": 5,
    "IV": 4,
    "I": 1,
}

WORD_NUMBERS = {
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
    "ten": 10,
    "eleven": 11,
    "twelve": 12,
    "thirteen": 13,
    "fourteen": 14,
    "fifteen": 15,
    "sixteen": 16,
    "seventeen": 17,
    "eighteen": 18,
    "nineteen": 19,
    "twenty": 20,
}


@dataclass
class Settings:
    bodyFont: str
    bodySize: int
    headingSize: int
    pageBreakPerChapter: bool
    separatorMode: Literal["stars", "image", "none"]
    separatorImagePath: str | None
    oddEvenHeaders: bool
    marginTop: float
    marginBottom: float
    marginInside: float
    marginOutside: float


@dataclass
class FileInput:
    name: str
    path: str


@dataclass
class ParagraphSample:
    text: str
    prev_text: str
    next_text: str


def progress(step: str) -> None:
    print(f"PROGRESS: {step}")
    sys.stdout.flush()


def safe_get_path(file_obj: dict) -> str | None:
    path = file_obj.get("path")
    if isinstance(path, str) and path.strip():
        return path
    return None


def parse_roman_number(token: str) -> int | None:
    token = token.upper()
    if not token or not re.fullmatch(r"[IVXLCDM]+", token):
        return None

    idx = 0
    total = 0
    while idx < len(token):
        if idx + 1 < len(token) and token[idx : idx + 2] in ROMAN_MAP:
            total += ROMAN_MAP[token[idx : idx + 2]]
            idx += 2
        else:
            total += ROMAN_MAP[token[idx]]
            idx += 1
    return total if total > 0 else None


def parse_word_number(token: str) -> int | None:
    return WORD_NUMBERS.get(token.lower())


def normalize_chapter(text: str) -> str:
    clean = re.sub(r"\s+", " ", text.strip())
    match = CHAPTER_PATTERN.match(clean)
    if not match:
        return clean

    label = match.group(2).strip()
    if label.isdigit():
        return f"Chapter {int(label)}"

    roman_value = parse_roman_number(label)
    if roman_value is not None:
        return f"Chapter {roman_value}"

    word_value = parse_word_number(label)
    if word_value is not None:
        return f"Chapter {word_value}"

    return f"Chapter {label.title()}"


def is_chapter_heading(text: str) -> bool:
    return bool(CHAPTER_PATTERN.match(text.strip()))


def is_subheading(text: str, next_text: str | None) -> bool:
    stripped = text.strip()
    words = stripped.split()
    if len(words) < 2 or len(words) > 10:
        return False
    if stripped.endswith("."):
        return False
    if next_text is None or not next_text.strip():
        return False
    return bool(re.match(r"^[A-Z0-9][^!?]*$", stripped))


def ai_classify(sample: ParagraphSample, api_key: str) -> dict:
    if requests is None:
        raise RuntimeError("requests is not installed")
    user_payload = {
        "text": sample.text[:500],
        "previous": sample.prev_text[:250],
        "next": sample.next_text[:250],
    }
    payload = {
        "model": MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Classify paragraph using context. Return strict JSON with keys: "
                    "type (heading|subheading|body), normalized_heading, confidence (0..1)."
                ),
            },
            {"role": "user", "content": json.dumps(user_payload)},
        ],
        "response_format": {"type": "json_object"},
        "temperature": 0,
    }
    response = requests.post(
        OPENROUTER_URL,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://localhost/kdp-formatter",
            "X-Title": "KDP Formatter Desktop",
        },
        data=json.dumps(payload),
        timeout=20,
    )
    response.raise_for_status()
    content = response.json()["choices"][0]["message"]["content"]
    return json.loads(content)


def apply_layout(doc: Document, settings: Settings) -> None:
    if WD_SECTION_START is None or Inches is None:
        raise RuntimeError("python-docx is not installed")
    for section in doc.sections:
        section.start_type = WD_SECTION_START.NEW_PAGE
        section.page_width = Inches(6)
        section.page_height = Inches(9)
        section.top_margin = Inches(settings.marginTop)
        section.bottom_margin = Inches(settings.marginBottom)
        section.left_margin = Inches(settings.marginInside)
        section.right_margin = Inches(settings.marginOutside)
        section.gutter = Inches(max(settings.marginInside - settings.marginOutside, 0))
        section.odd_and_even_pages_header_footer = settings.oddEvenHeaders


def add_separator(doc: Document, settings: Settings) -> None:
    if WD_ALIGN_PARAGRAPH is None or Pt is None:
        raise RuntimeError("python-docx is not installed")
    if settings.separatorMode == "none":
        return

    sep = doc.add_paragraph()
    sep.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if settings.separatorMode == "stars":
        run = sep.add_run("***")
        run.font.name = settings.bodyFont
        run.font.size = Pt(settings.bodySize)
    elif settings.separatorMode == "image" and settings.separatorImagePath:
        image_path = Path(settings.separatorImagePath)
        if image_path.exists():
            sep.add_run().add_picture(str(image_path), width=Inches(1.2))


def read_paragraphs(files: list[dict]) -> list[str]:
    if Document is None:
        raise RuntimeError("python-docx is not installed")
    paragraphs: list[str] = []
    for file in files:
        path = safe_get_path(file)
        if not path:
            continue
        if not os.path.exists(path):
            continue
        try:
            src = Document(path)
            for p in src.paragraphs:
                text = p.text.replace("\u00a0", " ").strip()
                if text:
                    paragraphs.append(text)
        except Exception:
            progress(f"Skipping invalid file: {file.get('name', path)}")
    return paragraphs


def main() -> int:
    if Document is None:
        raise RuntimeError("python-docx is required to run processor")
    payload = json.loads(sys.stdin.read())
    files = payload.get("files", [])
    settings = Settings(**payload["settings"])
    api_key = os.getenv("OPENROUTER_API_KEY", "").strip()

    progress("Merging chapters")
    all_paragraphs = read_paragraphs(files)

    progress("Cleaning formatting")
    merged = Document()

    progress("Detecting structure")
    for idx, raw in enumerate(all_paragraphs):
        text = raw.strip()
        if text == "***":
            continue

        prev_text = all_paragraphs[idx - 1] if idx > 0 else ""
        next_text = all_paragraphs[idx + 1] if idx + 1 < len(all_paragraphs) else ""
        p = merged.add_paragraph(text)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for r in p.runs:
            r.font.name = settings.bodyFont
            r.font.size = Pt(settings.bodySize)
            r.bold = False

        paragraph_type = "body"
        normalized = text

        if is_chapter_heading(text):
            paragraph_type = "heading"
            normalized = normalize_chapter(text)
        elif is_subheading(text, next_text):
            paragraph_type = "subheading"
        elif api_key:
            try:
                ai = ai_classify(ParagraphSample(text=text, prev_text=prev_text, next_text=next_text), api_key)
                confidence = float(ai.get("confidence", 0))
                if confidence >= 0.65:
                    paragraph_type = ai.get("type", "body")
                    normalized = str(ai.get("normalized_heading") or text).strip()
            except Exception:
                pass

        if paragraph_type == "heading":
            p.text = ""
            run = p.add_run(normalized)
            run.bold = True
            run.font.name = settings.bodyFont
            run.font.size = Pt(settings.headingSize)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            if settings.pageBreakPerChapter:
                run.add_break(WD_BREAK.PAGE)
            add_separator(merged, settings)

        elif paragraph_type == "subheading":
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for r in p.runs:
                r.bold = True

    progress("Applying formatting")
    apply_layout(merged, settings)

    progress("Finalizing")
    out_dir = tempfile.mkdtemp(prefix="kdp-output-")
    output = os.path.join(out_dir, "formatted_book.docx")
    merged.save(output)
    print(f"RESULT: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
