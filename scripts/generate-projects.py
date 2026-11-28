#!/usr/bin/env python3
import json
import posixpath
import re
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent.parent
PROJECTS_DIR = ROOT / "projets"
OUTPUT = ROOT / "projects-data.js"


class ProjectPageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.metadata = {}
        self.title = ""
        self.paragraphs = []
        self.first_image = ""
        self._capture = None
        self._text = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("name", "").startswith("project-"):
            self.metadata[attrs["name"][8:]] = attrs.get("content", "").strip()
        elif tag == "h1" and not self.title:
            self._capture = "title"
            self._text = []
        elif tag == "p":
            self._capture = "paragraph"
            self._text = []
        elif tag == "img" and not self.first_image:
            self.first_image = attrs.get("src", "").strip()

    def handle_endtag(self, tag):
        if tag == "h1" and self._capture == "title":
            self.title = " ".join("".join(self._text).split())
            self._capture = None
        elif tag == "p" and self._capture == "paragraph":
            text = " ".join("".join(self._text).split())
            if text:
                self.paragraphs.append(text)
            self._capture = None

    def handle_data(self, data):
        if self._capture:
            self._text.append(data)


def project_image_path(source, page_path):
    if not source:
        return ""
    parsed = urlsplit(source)
    if parsed.scheme or parsed.netloc or source.startswith("/"):
        return source
    relative = Path(PurePosixPath(source))
    return posixpath.normpath(
        f"{page_path.parent.relative_to(ROOT).as_posix()}/{relative.as_posix()}"
    )


def main():
    projects = []
    for page_path in sorted(PROJECTS_DIR.glob("*.html")):
        parser = ProjectPageParser()
        parser.feed(page_path.read_text(encoding="utf-8"))
        slug = page_path.stem
        title = parser.metadata.get("title") or parser.title or re.sub(r"[-_]+", " ", slug).title()
        description = parser.metadata.get("description", "")
        if not description:
            description = parser.paragraphs[1] if len(parser.paragraphs) > 1 else ""

        projects.append({
            "title": title,
            "href": page_path.relative_to(ROOT).as_posix(),
            "image": project_image_path(parser.metadata.get("image") or parser.first_image, page_path),
            "description": description,
            "category": parser.metadata.get("category", ""),
            "year": parser.metadata.get("year", ""),
            "date": parser.metadata.get("date", ""),
            "carousel": parser.metadata.get("carousel", "").lower() == "true",
        })

    OUTPUT.write_text(
        "window.projectCatalog = "
        + json.dumps(projects, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"{len(projects)} projets enregistrés dans {OUTPUT.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
