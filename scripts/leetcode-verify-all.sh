#!/bin/sh
# Verifies the doocs problem set in ID batches, so each batch writes its
# verified problems before the next one starts. Re-running a batch is safe
# (`--merge` replaces only the problems it re-verifies).
#
#   sh scripts/leetcode-verify-all.sh
#   BATCH_SIZE=200 JOBS=4 sh scripts/leetcode-verify-all.sh
#   BATCH_START=601 BATCH_END=900 SHARDS=2 sh scripts/leetcode-verify-all.sh
#
# JOBS is the total number of Docker worker processes; SHARDS splits them across
# that many concurrent containers (each gets JOBS/SHARDS workers).
set -eu

BATCH_SIZE=${BATCH_SIZE:-300}
BATCH_START=${BATCH_START:-1}
BATCH_END=${BATCH_END:-4137}
JOBS=${JOBS:-8}
SHARDS=${SHARDS:-4}

start=$BATCH_START
while [ "$start" -le "$BATCH_END" ]; do
  end=$((start + BATCH_SIZE - 1))
  if [ "$end" -gt "$BATCH_END" ]; then end=$BATCH_END; fi
  ids=""
  n=$start
  while [ "$n" -le "$end" ]; do
    ids="${ids:+$ids,}$n"
    n=$((n + 1))
  done
  echo "=== LeetCode problems $start-$end"
  node scripts/leetcode.mjs verify --merge --ids "$ids" --jobs "$JOBS" --shards "$SHARDS"
  start=$((end + 1))
done

# The non-LeetCode sets use their own id ranges, so they are verified by source
# once the LeetCode ranges are done. SOURCES=0 skips them.
if [ "${SOURCES:-1}" = "1" ] && [ "$BATCH_START" -eq 1 ]; then
  for source in lcof lcof2 lcci lcp lcs; do
    echo "=== doocs set $source"
    node scripts/leetcode.mjs verify --merge --source "$source" --jobs "$JOBS" --shards "$SHARDS"
  done
fi
