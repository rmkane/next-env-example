#!/usr/bin/env bash
# Points this clone at the tracked hooks in .githooks/. Safe to run repeatedly.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

current=$(git config --local --get core.hooksPath || true)
if [ -n "$current" ] && [ "$current" != .githooks ]; then
  echo "core.hooksPath is already set to '$current'; not overwriting it." >&2
  echo "To replace it: git config --local --unset core.hooksPath, then retry." >&2
  exit 1
fi

chmod +x .githooks/*
git config --local core.hooksPath .githooks
echo "Git hooks installed from .githooks/"
