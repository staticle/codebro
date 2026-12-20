#!/bin/sh
# Generates every missing solution, proves each one by executing it, and feeds
# the failures back into the next round until nothing is left to fix.
#
#   sh scripts/leetcode-solgen-loop.sh
#   ROUNDS=3 CONCURRENCY=12 JOBS=6 SHARDS=1 sh scripts/leetcode-solgen-loop.sh
#   LANGUAGES=rust sh scripts/leetcode-solgen-loop.sh
#   INGEST=1 sh scripts/leetcode-solgen-loop.sh
#   ROUNDS=1 REGENERATE=1 sh scripts/leetcode-solgen-loop.sh   # verify once, then refill
#
# ROUNDS counts verification passes. REGENERATE=1 adds a final generation pass
# after the loop that refills whatever the last verify dropped, without
# executing it: the solutions exist again, but only the ones that passed are
# recorded as verified.
#
# Each round:
#   1. generate the missing languages   (solgen-api.mjs --all)
#   2. fold answers into solutions/     (merge-solutions)
#   3. apply them to raw.json           (solutions)
#   4. execute only what changed        (verify --slugs ... --merge)
#   5. drop the languages that failed   (prune-failed)
#
# Step 5 is what makes the loop converge: a language that failed leaves both
# `solutions/` and the answer files, so the next round asks for it again.
#
# Run this only when no other `verify` is running — `verified.json` has a single
# writer and two concurrent verifies corrupt it.
set -eu

ROUNDS=${ROUNDS:-5}
CONCURRENCY=${CONCURRENCY:-12}
JOBS=${JOBS:-6}
SHARDS=${SHARDS:-1}
CHUNK=${CHUNK:-150}
INGEST=${INGEST:-0}
REGENERATE=${REGENERATE:-0}
# Empty means every language the queue asks for.
LANGUAGES=${LANGUAGES:-}
# Generation drives Gemini's web app over CDP: TABS caps how many prompts run
# in parallel, CDP is the browser endpoint.
TABS=${TABS:-}
CDP=${CDP:-}
SOLGEN_FLAGS="${TABS:+--tabs $TABS} ${CDP:+--cdp $CDP}"

count() {
  node -e "process.stdout.write(String(require('./build/leetcode/solgen/touched.json').length))"
}

round=1
while [ "$round" -le "$ROUNDS" ]; do
  echo "=== round $round/$ROUNDS"

  echo "--- generating"
  node scripts/leetcode/solgen-api.mjs --all --skip-untyped --concurrency "$CONCURRENCY" \
    $SOLGEN_FLAGS \
    ${LANGUAGES:+--languages "$LANGUAGES"} || true

  echo "--- merging"
  node scripts/leetcode.mjs merge-solutions
  touched=$(count)
  if [ "$touched" -eq 0 ]; then
    echo "nothing new to generate; stopping"
    break
  fi

  echo "--- applying"
  node scripts/leetcode.mjs solutions

  echo "--- verifying $touched problems in chunks of $CHUNK"
  node -e '
    const t = require("./build/leetcode/solgen/touched.json");
    const size = Number(process.env.CHUNK || 150);
    for (let i = 0; i < t.length; i += size) console.log(t.slice(i, i + size).join(","));
  ' > /tmp/solgen-chunks.txt
  while IFS= read -r slugs; do
    [ -n "$slugs" ] || continue
    node scripts/leetcode.mjs verify --merge --reuse-cases --slugs "$slugs" --jobs "$JOBS" --shards "$SHARDS" \
      ${LANGUAGES:+--languages "$LANGUAGES"}
  done < /tmp/solgen-chunks.txt

  echo "--- pruning failures"
  pruned=$(node scripts/leetcode.mjs prune-failed ${LANGUAGES:+--languages "$LANGUAGES"} | sed -n 's/^pruned \([0-9][0-9]*\).*/\1/p')
  echo "pruned: ${pruned:-0}"
  if [ "${pruned:-0}" -eq 0 ]; then
    echo "every generated solution verified; stopping"
    break
  fi
  round=$((round + 1))
done

if [ "$REGENERATE" = "1" ]; then
  echo "=== regenerating what verification dropped"
  node scripts/leetcode/solgen-api.mjs --all --skip-untyped --concurrency "$CONCURRENCY" \
    $SOLGEN_FLAGS \
    ${LANGUAGES:+--languages "$LANGUAGES"} || true
  node scripts/leetcode.mjs merge-solutions
  node scripts/leetcode.mjs solutions
fi

echo "=== verified language slots"
node -e '
  const v = require("./build/leetcode/verified.json").problems;
  let slots = 0;
  for (const slug of Object.keys(v)) slots += v[slug].languages.length;
  console.log(`${slots} verified across ${Object.keys(v).length} problems`);
'

if [ "$INGEST" = "1" ]; then
  echo "=== ingesting into the app"
  node scripts/leetcode.mjs ingest
fi
