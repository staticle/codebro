#!/bin/sh
# Installs the pre-commit fallow audit hook into .git/hooks.
set -e
HOOK="$(git rev-parse --git-dir)/hooks/pre-commit"
cat > "$HOOK" <<'EOF'
#!/bin/sh
# Audit only the staged change against HEAD.
npx fallow audit --staged --format json --quiet
# Re-validate shipped solutions when problem data or the driver schema changes.
if git diff --cached --name-only | grep -qE '^(problems/|src/data/problems/|src/engine/driver/|scripts/validate-solutions)'; then
  node scripts/validate-solutions.mjs || exit 1
fi
EOF
chmod +x "$HOOK"
echo "Installed pre-commit fallow audit hook at $HOOK"
