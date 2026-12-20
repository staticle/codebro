#!/bin/sh
# Writes the playground's problem data from build/leetcode/verified.json.
#
#   sh scripts/leetcode-finalize.sh
#
# The app set keeps up to 20 cases per problem and drops cases whose expected
# output is larger than 8 KB (a combinatorial answer can be megabytes). The
# full verified set, with every case, goes to the gitignored datasets/ directory.
set -eu

# Company tags come from a separate repository; use them when it is cloned.
COMPANIES_REPO=${COMPANIES_REPO:-/tmp/leetcode-company-wise-problems}
if [ -d "$COMPANIES_REPO" ]; then
  node scripts/leetcode.mjs companies --companies-repo "$COMPANIES_REPO"
fi

node scripts/leetcode.mjs ingest --cases 20 --case-bytes 8192
node scripts/leetcode.mjs ingest --out datasets/leetcode
npm run ingest:problems -- problems/leetcode/
