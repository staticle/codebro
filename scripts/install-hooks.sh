#!/bin/sh
# Installs the pre-commit fallow audit hook into .git/hooks.
set -e
HOOK="$(git rev-parse --git-dir)/hooks/pre-commit"
cat > "$HOOK" <<'EOF'
#!/bin/sh
# Audit only the staged change against HEAD.
npx fallow audit --staged --format json --quiet
EOF
chmod +x "$HOOK"
echo "Installed pre-commit fallow audit hook at $HOOK"
