#!/usr/bin/env bash
# scripts/validate-project.sh
#
# Runs the full A-haPath type-check and test suite.
# Called by the current Kiro V3 Stop hook and directly by developers.
# The hook configuration follows https://kiro.dev/docs/hooks.md.
#
# Usage:
#   chmod +x scripts/validate-project.sh   (first time only)
#   ./scripts/validate-project.sh
#
# Requirements:
#   - Node.js 22.18+ in PATH
#   - npm ci --ignore-scripts already run (node_modules present)
#
# Exit codes:
#   0  — both check and test passed
#   1  — tsc type check failed
#   2  — npm test failed
#   3  — both failed

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${PROJECT_ROOT}"

echo "=== A-haPath validation ==="
echo "Project root: ${PROJECT_ROOT}"
echo ""

CHECK_FAILED=0
TEST_FAILED=0

# --- Type check ---
echo "--- npm run check (tsc --noEmit) ---"
if npm run check; then
  echo "✓ Type check passed"
else
  CHECK_FAILED=1
  echo "✗ Type check FAILED"
fi

echo ""

# --- Tests ---
echo "--- npm test ---"
if npm test; then
  echo "✓ Tests passed"
else
  TEST_FAILED=1
  echo "✗ Tests FAILED"
fi

echo ""

# --- Summary ---
if [ "${CHECK_FAILED}" -eq 0 ] && [ "${TEST_FAILED}" -eq 0 ]; then
  echo "=== All checks passed ==="
  exit 0
elif [ "${CHECK_FAILED}" -eq 1 ] && [ "${TEST_FAILED}" -eq 0 ]; then
  echo "=== Type check failed; tests passed ==="
  exit 1
elif [ "${CHECK_FAILED}" -eq 0 ] && [ "${TEST_FAILED}" -eq 1 ]; then
  echo "=== Type check passed; tests FAILED ==="
  exit 2
else
  echo "=== Both type check and tests FAILED ==="
  exit 3
fi
