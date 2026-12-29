#!/usr/bin/env bash
set -e
SOURCE="${BASH_SOURCE[0]}"
MAX_SYMLINK_DEPTH=40
SYMLINK_DEPTH=0
while [ -L "$SOURCE" ]; do
    if (( SYMLINK_DEPTH >= MAX_SYMLINK_DEPTH )); then
        printf 'error: too many symlinks while resolving launcher path\n' >&2
        exit 1
    fi
    ((SYMLINK_DEPTH += 1))
    SOURCE_DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
    LINK_TARGET="$(readlink "$SOURCE")"
    if [[ "$LINK_TARGET" = /* ]]; then
        SOURCE="$LINK_TARGET"
    else
        SOURCE="$SOURCE_DIR/$LINK_TARGET"
    fi
done
DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
read -rp "Input .txt: " IN
read -rp "Output file: " OUT
read -rp "Format [auto/csv/json/xlsx]: " FMT
if [[ -z "$FMT" || "$FMT" == "auto" ]]; then
    python3 "$DIR/cli.py" "$IN" "$OUT"
else
    python3 "$DIR/cli.py" "$IN" "$OUT" --format "$FMT"
fi
