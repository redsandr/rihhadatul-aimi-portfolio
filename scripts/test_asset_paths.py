"""Verify one Vite build resolves at both domain root and a repository subpath."""
from pathlib import Path
from urllib.parse import urljoin, urlparse

from check_deployment import Assets


root = Path(__file__).resolve().parents[1] / "dist"
# The choice, the website and the game, with media each one loads from script.
pages = {
    "": ["./media/share.png"],
    "web/": ["../media/character-poster.jpg"],
    "game/": ["../media/portrait.webp"],
}

for prefix in ("/", "/rihhadatul-aimi-portfolio/"):
    for page, extra in pages.items():
        assets = Assets()
        assets.feed((root / page / "index.html").read_text(encoding="utf-8"))
        url = f"https://example.test{prefix}{page}"
        for path in assets.paths + extra:
            resolved = urlparse(urljoin(url, path))
            if resolved.netloc != urlparse(url).netloc:
                continue
            target = resolved.path
            assert target.startswith(prefix), f"{path} escapes mount {prefix}: {target}"
            local_path = root / target[len(prefix):]
            if target.endswith("/"):
                local_path /= "index.html"
            assert local_path.is_file(), f"missing {local_path} for {url}"
        print(f"PASS {prefix}{page}: scripts, CSS, and media resolve inside the mount")
