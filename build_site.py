"""
Clean Static Site Builder for SFI West Bengal Portal.

1. Cleans and upgrades all HTML sources in backup_original_code/:
   - Fixes duplicated <head> block (e.g. booklets.html)
   - Fixes malformed `rel="stylesheet" / integrity=` attributes
   - Loads premium bilingual Google Fonts:
     Plus Jakarta Sans + Space Grotesk + Hind Siliguri
   - Removes unused jQuery 3.6.0 & AOS CDN CSS/JS
   - Injects shared sficec.in-style floating glass navbar + mega-menu +
     full-screen numbered mobile/tablet overlay (replacing .topbar + #header)
   - Links editorial.css?v=3 and motion.js?v=3
2. Emits clean, cacheable HTML/CSS/JS directly to the repository root
   (NO XOR document.write() blocking wrapper) with safe CSS minification.

Usage:
    python build_site.py
"""

import re
import shutil
from pathlib import Path

WORKSPACE_DIR = Path(__file__).resolve().parent
SOURCE_DIR = WORKSPACE_DIR / "backup_original_code"
NAV_PARTIAL_PATH = SOURCE_DIR / "sf_navbar.partial.html"

ASSET_VER = "25"

NEW_FONTS_LINK = (
    '<link href="https://fonts.googleapis.com/css2?'
    'family=Plus+Jakarta+Sans:wght@400;500;600;700;800&'
    'family=Space+Grotesk:wght@500;600;700&'
    'family=Tiro+Bangla:ital@0;1&display=swap" rel="stylesheet" />'
)

EDITORIAL_CSS_LINK = f'    <link href="editorial.css?v={ASSET_VER}" rel="stylesheet" />'
MOTION_JS_TAG = f'    <script defer src="motion.js?v={ASSET_VER}"></script>'


def minify_css_safe(css: str) -> str:
    """Safely minify CSS by removing comments and collapsing whitespace."""
    css = re.sub(r'/\*[\s\S]*?\*/', '', css)
    css = re.sub(r'\s+', ' ', css)
    css = re.sub(r'\s*([\{\};:,])\s*', r'\1', css)
    css = re.sub(r';\}', '}', css)
    return css.strip()


def write_text_atomic(dest: Path, content: str) -> None:
    """Write a generated file through a same-directory temp file."""
    tmp = dest.with_name(dest.name + ".tmp")
    tmp.write_text(content, encoding="utf-8")
    tmp.replace(dest)


def dedupe_head_block(html: str) -> str:
    """Collapse repeated <meta charset=...>...<link href="home.css".../> blocks."""
    head_match = re.search(r'(<head[^>]*>)([\s\S]*?)(</head>)', html, re.IGNORECASE)
    if not head_match:
        return html

    prefix, head_inner, suffix = head_match.group(1), head_match.group(2), head_match.group(3)
    markers = list(re.finditer(r'<meta\s+charset=["\']utf-8["\']\s*/?>', head_inner, re.IGNORECASE))
    if len(markers) <= 1:
        return html

    first_start = markers[0].start()
    last_start = markers[-1].start()
    cleaned_inner = head_inner[:first_start] + head_inner[last_start:]
    return html[:head_match.start()] + prefix + cleaned_inner + suffix + html[head_match.end():]


def inject_shared_navbar(html: str, nav_markup: str) -> str:
    """Replace legacy .topbar + #header (or previous #sfNav + #sfMobileMenu) with shared navbar."""
    # Case A: Replace already-injected sfNav + sfMobileMenu block
    if 'id="sfNav"' in html:
        sf_block = re.search(
            r'[ \t]*<!-- SFI WB — Floating Glassmorphic Pill Navbar[\s\S]*?<div id="sfMobileMenu"[\s\S]*?</div>\s*</div>\s*</div>',
            html,
            re.IGNORECASE,
        )
        if sf_block:
            return html[:sf_block.start()] + nav_markup + html[sf_block.end():]
        return html

    # Case B: Replace legacy topbar + header in one clean cut
    topbar_start = re.search(r'(?:[ \t]*<!-- TOP UTILITY BAR -->\s*)?<div[^>]*class=["\'][^"\']*\btopbar\b[^"\']*["\'][^>]*>', html, re.IGNORECASE)
    header_end = re.search(r'</header>', html, re.IGNORECASE)
    if topbar_start and header_end and topbar_start.start() < header_end.end():
        return html[:topbar_start.start()] + nav_markup + html[header_end.end():]

    # Case C: Replace standalone <header id="header">...</header>
    standalone_header = re.search(r'(?:[ \t]*<!-- HEADER / NAVIGATION -->\s*)?<header\b[^>]*id=["\']header["\'][^>]*>[\s\S]*?</header>', html, re.IGNORECASE)
    if standalone_header:
        return html[:standalone_header.start()] + nav_markup + html[standalone_header.end():]

    return html


def clean_html_source(html: str, nav_markup: str) -> str:
    """Apply lightweighting, premium fonts, shared navbar & design-system hooks."""
    html = dedupe_head_block(html)

    # Fix malformed `rel="stylesheet" / integrity=` tags
    html = re.sub(r'(rel=["\']stylesheet["\'])\s+/\s+(integrity=)', r'\1 \2', html, flags=re.IGNORECASE)

    # Upgrade Google Fonts to Plus Jakarta Sans + Space Grotesk + Hind Siliguri
    html = re.sub(
        r'<link\b[^>]*href=["\']https://fonts\.googleapis\.com/css2\?[^"\']+["\'][^>]*>',
        NEW_FONTS_LINK,
        html,
        flags=re.IGNORECASE,
    )

    # Remove unused jQuery 3.6.0 & AOS CDN tags
    html = re.sub(
        r'^[ \t]*<script\b[^>]*jquery@3\.6\.0[^>]*></script>\s*\r?\n?',
        '',
        html,
        flags=re.IGNORECASE | re.MULTILINE,
    )
    html = re.sub(
        r'^[ \t]*<link\b[^>]*aos@2\.3\.4/dist/aos\.css[^>]*>\s*\r?\n?',
        '',
        html,
        flags=re.IGNORECASE | re.MULTILINE,
    )
    html = re.sub(
        r'^[ \t]*<script\b[^>]*aos@2\.3\.4/dist/aos\.js[^>]*></script>\s*\r?\n?',
        '',
        html,
        flags=re.IGNORECASE | re.MULTILINE,
    )

    # Guard legacy AOS.init(...) calls
    html = re.sub(
        r'(?<!typeof AOS !== "undefined" && )(?<!if \(typeof AOS !== "undefined"\) \{ )AOS\.init\s*\(\s*\{[\s\S]*?\}\s*\)\s*;?',
        'if (typeof AOS !== "undefined") { AOS.init({ once: true }); }',
        html,
    )

    # Ensure editorial.css?v=ASSET_VER is linked once inside <head>
    html = re.sub(
        r'^[ \t]*<link\b[^>]*href=["\']editorial\.css(?:\?[^"\']*)?["\'][^>]*>\s*\r?\n?',
        '',
        html,
        flags=re.IGNORECASE | re.MULTILINE,
    )
    if re.search(r'<link\b[^>]*href=["\']home\.css["\'][^>]*>', html, re.IGNORECASE):
        html = re.sub(
            r'(<link\b[^>]*href=["\']home\.css["\'][^>]*>)',
            r'\1\n' + EDITORIAL_CSS_LINK,
            html,
            count=1,
            flags=re.IGNORECASE,
        )
    elif re.search(r'<link\b[^>]*href=["\']style\.css["\'][^>]*>', html, re.IGNORECASE):
        html = re.sub(
            r'(<link\b[^>]*href=["\']style\.css["\'][^>]*>)',
            r'\1\n' + EDITORIAL_CSS_LINK,
            html,
            count=1,
            flags=re.IGNORECASE,
        )
    else:
        html = re.sub(r'(</head>)', EDITORIAL_CSS_LINK + '\n\\1', html, count=1, flags=re.IGNORECASE)

    # Ensure motion.js?v=ASSET_VER is linked once before </body>
    html = re.sub(
        r'^[ \t]*<script\b[^>]*src=["\']motion\.js(?:\?[^"\']*)?["\'][^>]*></script>\s*\r?\n?',
        '',
        html,
        flags=re.IGNORECASE | re.MULTILINE,
    )
    html = re.sub(r'(</body>)', MOTION_JS_TAG + '\n\\1', html, count=1, flags=re.IGNORECASE)

    # Replace legacy topbar + header with unified sficec-style navbar
    html = inject_shared_navbar(html, nav_markup)

    return html


def build() -> None:
    if not SOURCE_DIR.exists():
        raise FileNotFoundError(f"Source directory not found: {SOURCE_DIR}")

    nav_markup = NAV_PARTIAL_PATH.read_text(encoding="utf-8") if NAV_PARTIAL_PATH.exists() else ""
    if not nav_markup:
        raise FileNotFoundError(f"Navbar partial missing: {NAV_PARTIAL_PATH}")

    print(f"Building clean static site from: {SOURCE_DIR}")
    html_count = 0
    css_count = 0
    js_count = 0
    other_count = 0

    for src in sorted(SOURCE_DIR.iterdir()):
        if not src.is_file() or src.name.endswith(".partial.html"):
            continue

        dest = WORKSPACE_DIR / src.name
        suffix = src.suffix.lower()

        if suffix == ".html":
            raw = src.read_text(encoding="utf-8", errors="ignore")
            cleaned = clean_html_source(raw, nav_markup)
            if cleaned != raw:
                src.write_text(cleaned, encoding="utf-8")
            dest.write_text(cleaned, encoding="utf-8")
            html_count += 1
        elif suffix == ".css":
            raw = src.read_text(encoding="utf-8", errors="ignore")
            write_text_atomic(dest, minify_css_safe(raw))
            css_count += 1
        elif suffix == ".js":
            shutil.copy2(src, dest)
            js_count += 1
        else:
            shutil.copy2(src, dest)
            other_count += 1

    print(
        f"Build complete: {html_count} HTML, {css_count} CSS (minified), "
        f"{js_count} JS, {other_count} other asset(s) written to {WORKSPACE_DIR}"
    )


if __name__ == "__main__":
    build()
