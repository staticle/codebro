One bucket is poisonous, a pig dies exactly `minutesToDie` after drinking poison, and we have `minutesToTest` minutes to identify the bucket. The naive trap is to assume a pig can test only one bucket, or that `p` pigs yield only `2^p` outcomes. A pig can drink from many buckets at once, and it can be observed over several rounds, so its fate carries more information than a single bit.

## The key observation

With `t = floor(minutesToTest / minutesToDie)` rounds available, a pig has `t + 1` distinguishable fates: die in round 1 through `t`, or survive. So `p` pigs produce `(t + 1)^p` outcome vectors. If that is at least `buckets`, every bucket can be given a unique vector; if not, two buckets share a vector and cannot be told apart. The answer is therefore the smallest `p` with `(t + 1)^p >= buckets`.

## Approach

- Set `base = minutesToTest // minutesToDie + 1`.
- Start `capacity = 1`, `pigs = 0`; while `capacity < buckets`, multiply by `base` and increment `pigs`.
- Return `pigs`.

Sufficiency has a constructive proof. Number the buckets in base `base` using as many digits as there are pigs. Pig `r` drinks bucket `b` in the round equal to `b`'s `r`-th digit; digit `0` means it never drinks that bucket. If pig `r` dies in round `q`, the poisonous bucket has digit `q` at position `r`, and survival means digit `0`. The digit vector is unique per bucket, so the observed vector decodes to exactly one bucket. A pig that dies early cannot drink in later rounds, but its digit is already known, so no information is lost.

```text
t = minutesToTest // minutesToDie
base = t + 1
pigs = 0
capacity = 1
while capacity < buckets:
    capacity *= base
    pigs += 1
return pigs
```

The lower bound is the counting argument above: with `p` pigs there are at most `base^p` distinct observation vectors, and since any bucket could be the poisonous one, fewer vectors than buckets would leave two candidates indistinguishable. The construction shows that `base^p >= buckets` is also sufficient, and the loop returns exactly the least `p` satisfying the bound.

## Complexity

- **Time:** `O(log_base buckets)` - at most 10 iterations, since `buckets <= 1000` and `base >= 2`.
- **Space:** `O(1)`.

## Edge cases

- `buckets = 1`: zero pigs suffice, and the loop does not run.
- `minutesToTest == minutesToDie`: one round, `base = 2`, the classic binary split.
- Exact powers: `buckets = 4`, `base = 2` gives 2 pigs (`2^1 < 4`, `2^2 = 4`).
- `buckets = 4`, `base = 3` also gives 2 pigs (`3^1 < 4 <= 3^2`), matching the second example.
- `buckets = 1000`, `base = 2`: 10 pigs (`2^10 = 1024`).
- The capacity product stays small under these constraints, but the C reference uses `long long` to keep the reasoning overflow-safe.
