"""Convert non-empty text-file lines into numbered CSV rows."""

import argparse
import csv
import os
from pathlib import Path


def parse_args() -> argparse.Namespace:
    """Parse the input text file and output CSV paths."""
    parser = argparse.ArgumentParser(
        description="Clean a text file and write its non-empty lines to CSV."
    )
    parser.add_argument("input", type=Path, help="Path to the input .txt file")
    parser.add_argument("output", type=Path, help="Path to the output .csv file")
    return parser.parse_args()


def convert_text_to_csv(input_path: Path, output_path: Path) -> None:
    """Write trimmed, non-empty input lines as numbered CSV rows."""
    if input_path.exists() and output_path.exists():
        if os.path.samefile(input_path, output_path):
            raise ValueError("input and output paths must refer to different files")

    with input_path.open("r", encoding="utf-8") as input_file:
        cleaned_rows = [line.strip() for line in input_file if line.strip()]

    with output_path.open("w", encoding="utf-8", newline="") as output_file:
        writer = csv.writer(output_file)
        writer.writerow(["number", "text"])
        writer.writerows(enumerate(cleaned_rows, start=1))


def main() -> int:
    """Run the command-line converter."""
    args = parse_args()
    try:
        convert_text_to_csv(args.input, args.output)
    except (OSError, UnicodeError, ValueError) as error:
        raise SystemExit(f"error: {error}") from error
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
