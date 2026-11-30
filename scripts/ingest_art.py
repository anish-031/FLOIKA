#!/usr/bin/env python3
"""Crop FLOIKA contact sheets into optimized WebP portraits.

Looks for the 1/1 sheet, the legendary sheet, and the Obsidian Magma still.
Writes public/collection images and lib/pieces.generated.ts.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "collection"
GENERATED = ROOT / "lib" / "pieces.generated.ts"

SEARCH = [
    Path("/agent/uploads"),
    ROOT / "art-source",
    Path("/agent/uploads".replace("uploads", "uploads")),
]


def find_named(fragment: str) -> Path | None:
    matches: list[Path] = []
    for folder in SEARCH:
        if not folder.exists():
            continue
        for path in sorted(folder.iterdir()):
            if path.is_file() and fragment in path.name.lower():
                matches.append(path)
    return matches[0] if matches else None


def luminance_rows(image: Image.Image, axis: str) -> list[float]:
    rgb = image.convert("RGB")
    width, height = rgb.size
    pixels = rgb.load()
    stats: list[float] = []
    if axis == "y":
        step = max(1, width // 96)
        for y in range(height):
            total = 0.0
            total_sq = 0.0
            count = 0
            for x in range(0, width, step):
                red, green, blue = pixels[x, y]
                lum = (red + green + blue) / 3
                total += lum
                total_sq += lum * lum
                count += 1
            mean = total / count
            stats.append(max(0.0, total_sq / count - mean * mean) ** 0.5)
    else:
        step = max(1, height // 96)
        for x in range(width):
            total = 0.0
            total_sq = 0.0
            count = 0
            for y in range(0, height, step):
                red, green, blue = pixels[x, y]
                lum = (red + green + blue) / 3
                total += lum
                total_sq += lum * lum
                count += 1
            mean = total / count
            stats.append(max(0.0, total_sq / count - mean * mean) ** 0.5)
    return stats


def bands(stds: list[float]) -> list[tuple[int, int]]:
    ordered = sorted(stds)
    threshold = max(6.0, ordered[max(0, int(len(ordered) * 0.12))] * 1.15)
    content: list[tuple[int, int]] = []
    start: int | None = None
    for index, value in enumerate(stds):
        hot = value > threshold
        if hot and start is None:
            start = index
        elif not hot and start is not None:
            if index - start > 8:
                content.append((start, index))
            start = None
    if start is not None and len(stds) - start > 8:
        content.append((start, len(stds)))
    return content


def grid_fallback(width: int, height: int, count: int) -> list[tuple[int, int, int, int]]:
    options = []
    for cols in range(1, count + 1):
        if count % cols:
            continue
        rows = count // cols
        options.append((cols, rows))
    landscape = width >= height
    options.sort(key=lambda item: 0 if ((item[0] >= item[1]) == landscape) else 1)
    cols, rows = options[0]
    cell_w = width / cols
    cell_h = height / rows
    boxes = []
    for row in range(rows):
        for col in range(cols):
            boxes.append(
                (
                    round(col * cell_w),
                    round(row * cell_h),
                    round((col + 1) * cell_w),
                    round((row + 1) * cell_h),
                )
            )
    return boxes


def cells_for(image: Image.Image, count: int) -> list[tuple[int, int, int, int]]:
    width, height = image.size
    row_bands = bands(luminance_rows(image, "y"))
    col_bands = bands(luminance_rows(image, "x"))
    if len(row_bands) * len(col_bands) == count:
        boxes = []
        for top, bottom in row_bands:
            for left, right in col_bands:
                boxes.append((left, top, right, bottom))
        return boxes
    return grid_fallback(width, height, count)


def average(image: Image.Image) -> tuple[float, float, float]:
    sample = image.convert("RGB").resize((24, 24))
    stats = ImageStat.Stat(sample)
    return tuple(stats.mean)  # type: ignore[return-value]


def save_webp(image: Image.Image, path: Path, longest: int) -> tuple[int, int]:
    copy = image.convert("RGB")
    copy.thumbnail((longest, longest), Image.Resampling.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    copy.save(path, "WEBP", quality=76, method=6)
    return copy.size


def js_string(value: str) -> str:
    return json.dumps(value)


def main() -> None:
    sheet_one = find_named("sheet-1of1") or find_named("sheet-1")
    sheet_leg = find_named("legendary")
    obsidian = find_named("obsidian")
    if not any((sheet_one, sheet_leg, obsidian)):
        print("No source sheets found. Leaving the current manifest in place.")
        return

    pieces: list[dict[str, object]] = []
    obsidian_color = average(Image.open(obsidian)) if obsidian else None
    obsidian_saved = False

    if obsidian and not sheet_one:
        image = Image.open(obsidian)
        src = "/collection/obsidian.webp"
        width, height = save_webp(image, ROOT / "public" / src.lstrip("/"), 1600)
        pieces.append(
            piece(
                "obsidian-magma",
                "Obsidian Magma",
                "1/1",
                1,
                src,
                width,
                height,
                "FLOIKA 1/1 portrait Obsidian Magma, a stylized character on yellow",
                "The first named of the ten. Black glass with the heat still in it.",
            )
        )
        obsidian_saved = True

    def consume(path: Path | None, rarity: str, count: int, folder: str) -> None:
        nonlocal obsidian_saved
        if path is None:
            return
        image = Image.open(path).convert("RGB")
        boxes = cells_for(image, count)
        best_index = None
        best_distance = 10**12
        crops = []
        for box in boxes:
            crop = image.crop(box)
            inset = max(2, min(crop.size) // 80)
            crop = crop.crop((inset, inset, crop.width - inset, crop.height - inset))
            crops.append(crop)
            if obsidian_color and rarity == "1/1":
                color = average(crop)
                distance = sum((color[channel] - obsidian_color[channel]) ** 2 for channel in range(3))
                if distance < best_distance:
                    best_distance = distance
                    best_index = len(crops) - 1
        for index, crop in enumerate(crops):
            number = index + 1
            is_obsidian = rarity == "1/1" and index == best_index and best_distance < 2500
            if is_obsidian and obsidian:
                crop = Image.open(obsidian).convert("RGB")
                obsidian_saved = True
            name = "Obsidian Magma" if is_obsidian else f"{rarity} · {number:02d}"
            piece_id = "obsidian-magma" if is_obsidian else f"{folder}-{number:02d}"
            src = f"/collection/{folder}/{number:02d}.webp"
            width, height = save_webp(crop, ROOT / "public" / src.lstrip("/"), 1400 if is_obsidian else 1000)
            blurb = (
                "The first named of the ten. Black glass with the heat still in it."
                if is_obsidian
                else (
                    "A 1/1 portrait in the yellow room. No edition."
                    if rarity == "1/1"
                    else "One of twenty. Closer to the ten than to the crowd."
                )
            )
            alt = f"FLOIKA {rarity} portrait {number:02d}, {name}, stylized character on yellow"
            pieces.append(piece(piece_id, name, rarity, number, src, width, height, alt, blurb))

    consume(sheet_one, "1/1", 10, "one")
    consume(sheet_leg, "Legendary", 20, "legendary")

    if not pieces:
        print("Sheets were found but no portraits were written.")
        return

    lines = [
        'import type { Piece } from "./types";',
        "",
        "export const pieces: Piece[] = [",
    ]
    for item in pieces:
        lines.append("  {")
        for key in ("id", "name", "rarity", "number", "src", "width", "height", "alt", "blurb"):
            value = item[key]
            rendered = value if isinstance(value, int) else js_string(str(value))
            lines.append(f"    {key}: {rendered},")
        lines.append("  },")
    lines.append("];")
    lines.append("")
    GENERATED.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {len(pieces)} portraits. Obsidian still used: {obsidian_saved}")


def piece(
    piece_id: str,
    name: str,
    rarity: str,
    number: int,
    src: str,
    width: int,
    height: int,
    alt: str,
    blurb: str,
) -> dict[str, object]:
    return {
        "id": piece_id,
        "name": name,
        "rarity": rarity,
        "number": number,
        "src": src,
        "width": width,
        "height": height,
        "alt": alt,
        "blurb": blurb,
    }


if __name__ == "__main__":
    main()
