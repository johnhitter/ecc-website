import csv
import json
import os
import stat
import subprocess
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

import cli


class CliOutputTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.directory = Path(self.temp_dir.name)
        self.input_path = self.directory / "input.txt"
        self.input_path.write_text("  Alpha  \n\n Beta, value \n", encoding="utf-8")

    def tearDown(self) -> None:
        self.temp_dir.cleanup()

    def test_csv_keeps_headers_trims_lines_and_skips_blanks(self) -> None:
        output_path = self.directory / "output.csv"

        cli.convert_text_to_output(self.input_path, output_path)

        with output_path.open(encoding="utf-8", newline="") as output_file:
            self.assertEqual(
                list(csv.reader(output_file)),
                [["number", "text"], ["1", "Alpha"], ["2", "Beta, value"]],
            )

    def test_unknown_extension_falls_back_to_csv(self) -> None:
        output_path = self.directory / "output.data"

        cli.convert_text_to_output(self.input_path, output_path)

        self.assertTrue(output_path.read_text(encoding="utf-8").startswith("number,text"))

    def test_json_is_inferred_from_extension(self) -> None:
        output_path = self.directory / "output.json"

        cli.convert_text_to_output(self.input_path, output_path)

        self.assertEqual(
            json.loads(output_path.read_text(encoding="utf-8")),
            [{"number": 1, "text": "Alpha"}, {"number": 2, "text": "Beta, value"}],
        )

    def test_format_flag_overrides_extension(self) -> None:
        output_path = self.directory / "output.csv"
        result = subprocess.run(
            [
                sys.executable,
                str(Path(cli.__file__)),
                str(self.input_path),
                str(output_path),
                "--format",
                "json",
            ],
            capture_output=True,
            text=True,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(output_path.read_text(encoding="utf-8").startswith("["))

    def test_xlsx_writes_header_and_numbered_rows(self) -> None:
        appended_rows: list[list[object]] = []

        class FakeSheet:
            def append(self, row: list[object]) -> None:
                appended_rows.append(row)

        class FakeWorkbook:
            active = FakeSheet()

            def save(self, path: str | Path) -> None:
                Path(path).write_bytes(b"fake-xlsx")

        fake_openpyxl = types.ModuleType("openpyxl")
        fake_openpyxl.Workbook = FakeWorkbook
        output_path = self.directory / "output.xlsx"

        with patch.dict(sys.modules, {"openpyxl": fake_openpyxl}):
            cli.convert_text_to_output(self.input_path, output_path)

        self.assertEqual(
            appended_rows,
            [["number", "text"], [1, "Alpha"], [2, "Beta, value"]],
        )
        self.assertEqual(output_path.read_bytes(), b"fake-xlsx")

    def test_missing_openpyxl_has_install_instructions(self) -> None:
        output_path = self.directory / "output.xlsx"

        with patch.dict(sys.modules, {"openpyxl": None}):
            with self.assertRaisesRegex(RuntimeError, "pip install openpyxl"):
                cli.convert_text_to_output(self.input_path, output_path)

        self.assertFalse(output_path.exists())

    def test_failed_xlsx_write_preserves_existing_output(self) -> None:
        class FailingWorkbook:
            active = types.SimpleNamespace(append=lambda row: None)

            def save(self, path: str | Path) -> None:
                raise OSError("simulated write failure")

        fake_openpyxl = types.ModuleType("openpyxl")
        fake_openpyxl.Workbook = FailingWorkbook
        output_path = self.directory / "output.xlsx"
        output_path.write_bytes(b"existing output")

        with patch.dict(sys.modules, {"openpyxl": fake_openpyxl}):
            with self.assertRaisesRegex(OSError, "simulated write failure"):
                cli.convert_text_to_output(self.input_path, output_path)

        self.assertEqual(output_path.read_bytes(), b"existing output")
        self.assertEqual(list(self.directory.glob(".output.xlsx.*.xlsx")), [])

    def test_atomic_replace_preserves_existing_output_permissions(self) -> None:
        output_path = self.directory / "output.csv"
        output_path.write_text("old output", encoding="utf-8")
        output_path.chmod(0o640)

        cli.convert_text_to_output(self.input_path, output_path)

        self.assertEqual(stat.S_IMODE(output_path.stat().st_mode), 0o640)

    def test_new_output_permissions_respect_process_umask(self) -> None:
        output_path = self.directory / "new-output.csv"
        regular_file_path = self.directory / "regular-file"
        previous_umask = os.umask(0o027)
        try:
            with regular_file_path.open("w", encoding="utf-8"):
                pass
            cli.convert_text_to_output(self.input_path, output_path)
        finally:
            os.umask(previous_umask)

        self.assertEqual(
            stat.S_IMODE(output_path.stat().st_mode),
            stat.S_IMODE(regular_file_path.stat().st_mode),
        )

    def test_output_symlink_keeps_pointing_to_its_target(self) -> None:
        target_path = self.directory / "target.csv"
        symlink_path = self.directory / "output.csv"
        target_path.write_text("old output", encoding="utf-8")
        try:
            symlink_path.symlink_to(target_path)
        except (NotImplementedError, OSError) as error:
            self.skipTest(f"symlinks are unavailable: {error}")

        cli.convert_text_to_output(self.input_path, symlink_path)

        self.assertTrue(symlink_path.is_symlink())
        self.assertTrue(target_path.read_text(encoding="utf-8").startswith("number,text"))

    def test_invalid_utf8_does_not_replace_existing_output(self) -> None:
        self.input_path.write_bytes(b"Valid line\n\xff")
        output_path = self.directory / "output.json"
        output_path.write_text("existing output", encoding="utf-8")

        with self.assertRaises(UnicodeError):
            cli.convert_text_to_output(self.input_path, output_path)

        self.assertEqual(output_path.read_text(encoding="utf-8"), "existing output")

    def test_same_input_and_output_file_is_rejected(self) -> None:
        original = self.input_path.read_text(encoding="utf-8")

        with self.assertRaisesRegex(ValueError, "different files"):
            cli.convert_text_to_output(self.input_path, self.input_path)

        self.assertEqual(self.input_path.read_text(encoding="utf-8"), original)


if __name__ == "__main__":
    unittest.main()
