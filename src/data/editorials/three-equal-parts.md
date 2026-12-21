Split a binary array into three non-empty contiguous parts that represent the same binary value. Leading zeros are allowed, so `[0,1,1]` and `[1,1]` are equal, and the whole part counts (no truncation). Return boundary indices `[i, j]` with `i + 1 < j`, or `[-1, -1]`. The length can be $3 \cdot 10^4$.

The naive traps are converting parts to integers (they can have 30000 bits) and trying all $O(n^2)$ split pairs. The property to exploit is simpler: equal binary values have equal numbers of ones.

## Approach

Count the ones. If the total is not divisible by 3, no split exists. If it is zero, every part is zero and `[0, n-1]` works for $n \ge 3$.

Otherwise each part must contain exactly `cnt = total/3` ones. The third part is fixed: it starts at the first one of the last block of `cnt` ones and runs to the end, trailing zeros included. So:

1. Find `i`, the index of the 1st one (start of part 1's significant digits).
2. Find `j`, the index of the (`cnt`+1)-th one (start of part 2).
3. Find `k`, the index of the (2`cnt`+1)-th one (start of part 3).
4. Compare `arr[i]`, `arr[j]`, `arr[k]`, advancing all three while they are equal and `k < n`.
5. If `k` reached `n`, all three tails match: return `[i-1, j]`. Otherwise return `[-1, -1]`.

```text
cnt, rem = divmod(sum(arr), 3)
if rem != 0: return [-1, -1]
if cnt == 0: return [0, n-1]
i = index of the 1st one
j = index of the (cnt+1)-th one
k = index of the (2*cnt+1)-th one
while k < n and arr[i] == arr[j] == arr[k]:
    i += 1; j += 1; k += 1
return [i-1, j] if k == n else [-1, -1]
```

Each part must hold exactly `cnt` ones, so the one-blocks of the three parts are pinned, and part 3's pattern from `k` to the end is forced. Two binary values with the same one count are equal iff their bit tails from the first one agree - leading zeros add nothing. The loop performs exactly that comparison. On success `[i-1, j]` is a legal split: the parts are non-empty because `i < j <= k`, and part 1's value equals its tail from `i`. On failure some significant bit differs, so no choice of boundaries within these one-blocks can make all three values equal.

## Complexity

- **Time:** $O(n)$ - three scans to locate the one-blocks plus one comparison pass.
- **Space:** $O(1)$ - a few indices.

## Edge cases

- Total ones not divisible by 3: `[-1, -1]`, e.g. `[1,1,0,1,1]` has four ones.
- All zeros: `[0, n-1]` - e.g. `[0], [0...0], [0]`.
- Mismatched trailing zeros: `[-1, -1]`, e.g. `[1,0,1,1,0,0]`.
- Matching trailing zeros: success, e.g. `[1,0,0,1,0,0,1,0,0]`.
- `n = 3` is the minimum; `[1,1,1]` returns `[0,2]`.
