#!/usr/bin/env python3
"""Convert non-empty text-file lines into numbered CSV, JSON, or Excel rows."""

import argparse
import csv
import json
import os
import secrets
import stat
from pathlib import Path


def parse_args() -> argparse.Namespace:
    """Parse input/output paths and an optional output format."""
    parser = argparse.ArgumentParser(
        description="Clean a text file and write its non-empty lines to a file."
    )
    parser.add_argument("input", type=Path, help="Path to the input .txt file")
    parser.add_argument("output", type=Path, help="Path to the output file")
    parser.add_argument(
        "--format",
        choices=("csv", "json", "xlsx"),
        help="Output format (default: infer from extension, or use csv)",
    )
    return parser.parse_args()


def resolve_format(output_path: Path, requested_format: str | None) -> str:
    """Choose the requested output format or infer it from the file extension."""
    if requested_format is not None:
        return requested_format

    extension_formats = {".csv": "csv", ".json": "json", ".xlsx": "xlsx"}
    return extension_formats.get(output_path.suffix.lower(), "csv")


def write_xlsx(output_path: Path, rows: list[tuple[int, str]]) -> None:
    """Write numbered rows to an Excel workbook."""
    try:
        from openpyxl import Workbook
    except ModuleNotFoundError as error:
        if error.name != "openpyxl":
            raise
        raise RuntimeError(
            "Excel output requires openpyxl. Install it with: "
            "python3 -m pip install openpyxl"
        ) from error

    workbook = Workbook()
    worksheet = workbook.active
    worksheet.append(["number", "text"])
    for row in rows:
        worksheet.append(list(row))
    workbook.save(output_path)


def write_output(
    output_path: Path,
    output_format: str,
    rows: list[tuple[int, str]],
) -> None:
    """Write numbered rows in the selected format."""
    if output_format == "csv":
        with output_path.open("w", encoding="utf-8", newline="") as output_file:
            writer = csv.writer(output_file)
            writer.writerow(["number", "text"])
            writer.writerows(rows)
        return

    if output_format == "json":
        json_rows = [{"number": number, "text": text} for number, text in rows]
        with output_path.open("w", encoding="utf-8", newline="") as output_file:
            json.dump(json_rows, output_file, ensure_ascii=False, indent=2)
            output_file.write("\n")
        return

    write_xlsx(output_path, rows)


def create_temporary_output(destination_path: Path, output_format: str) -> Path:
    """Create a unique sibling file with normal umask-derived permissions."""
    for _ in range(10):
        temporary_path = destination_path.parent / (
            f".{destination_path.name}.{secrets.token_hex(16)}.{output_format}"
        )
        try:
            with temporary_path.open("x", encoding="utf-8"):
                pass
        except FileExistsError:
            continue
        return temporary_path

    raise FileExistsError(
        f"could not reserve a temporary output file beside {destination_path}"
    )


def convert_text_to_output(
    input_path: Path,
    output_path: Path,
    requested_format: str | None = None,
) -> None:
    """Write trimmed, non-empty input lines as numbered rows atomically."""
    destination_path = output_path.resolve()
    if input_path.exists() and destination_path.exists():
        if os.path.samefile(input_path, destination_path):
            raise ValueError("input and output paths must refer to different files")

    with input_path.open("r", encoding="utf-8") as input_file:
        cleaned_lines = [line.strip() for line in input_file if line.strip()]

    rows = list(enumerate(cleaned_lines, start=1))
    output_format = resolve_format(output_path, requested_format)
    existing_mode = (
        stat.S_IMODE(destination_path.stat().st_mode)
        if destination_path.exists()
        else None
    )
    temporary_path = create_temporary_output(destination_path, output_format)
    try:
        write_output(temporary_path, output_format, rows)
        if existing_mode is not None:
            os.chmod(temporary_path, existing_mode)
        os.replace(temporary_path, destination_path)
    finally:
        if temporary_path.exists():
            temporary_path.unlink()


def main() -> int:
    """Run the command-line converter."""
    args = parse_args()
    try:
        convert_text_to_output(args.input, args.output, args.format)
    except (OSError, UnicodeError, ValueError, RuntimeError) as error:
        raise SystemExit(f"error: {error}") from error
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
