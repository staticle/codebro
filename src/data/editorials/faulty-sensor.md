Two sensors recorded the same experiment, and at most one of them is defective: it dropped exactly one data point, shifted everything after it left, and filled the last slot with a random value guaranteed to differ from the dropped one. Given the two equal-length arrays, decide which sensor is bad - or return `-1` when neither is, or when the data cannot distinguish them. The naive trap is to try every possible drop position for each sensor and compare full arrays, which is `O(n^2)` and, worse, gets tangled in the random last value. The structure worth noticing is that a faulty sensor only ever differs from the correct one by being *shifted one position early* from the drop point onward.

## The key observation

Scan from the left. Up to the first index `i` where the arrays disagree, any drop must have happened at `i` or later - a drop before `i` would already have shifted the values and produced a mismatch earlier. From `i` on, if sensor 1 is the faulty one then its entries equal sensor 2's entries one position to the right:

`sensor1[j] == sensor2[j+1]` for `i <= j <= n-2`

and symmetrically `sensor2[j] == sensor1[j+1]` if sensor 2 is faulty. The last index `n-1` is excluded because that slot is the random replacement and cannot be predicted.

## Approach

1. Walk `i` forward while `sensor1[i] == sensor2[i]`, stopping at the first mismatch (or at `n-1`).
2. From `i` to `n-2`, test both shift relations.
3. If `sensor1[i+1] != sensor2[i]`, then sensor 2 cannot be the shifted copy of sensor 1, so sensor 1 must be the defective one: return `1`.
4. If `sensor1[i] != sensor2[i+1]`, then sensor 1 cannot be the shifted copy, so sensor 2 is defective: return `2`.
5. If both relations hold all the way, either sensor could be the faulty one - the data is ambiguous: return `-1`.

```text
i = 0
while i < n-1 and sensor1[i] == sensor2[i]:
    i += 1
while i < n-1:
    if sensor1[i+1] != sensor2[i]: return 1
    if sensor1[i] != sensor2[i+1]: return 2
    i += 1
return -1
```

The invariant is that for every index before `i`, the arrays agree, so neither can yet be shown faulty, and the shift relations are checked exactly on the suffix where a drop would still be visible. If sensor 2 were faulty, its suffix would satisfy `sensor2[j] == sensor1[j+1]` everywhere up to `n-2`; a single failure rules it out and leaves sensor 1 by the at-most-one-defect guarantee. If neither relation ever fails, both explanations fit the visible data equally well, which is precisely the undecidable case. Identical arrays produce no mismatch at all and fall through to `-1`.

## Complexity

- **Time:** `O(n)` - each index is examined a constant number of times.
- **Space:** `O(1)` - only the index is tracked.

## Edge cases

- `n = 1`: no visible suffix, so the answer is always `-1`.
- Identical arrays: no mismatch, `-1` (no defect, and a drop would have shifted something).
- Arrays differing only at the last index: the drop could be the last element of either sensor, `-1`.
- A mismatch at index `0`: the relations decide immediately, since the whole suffix is visible.
- Repeated equal values may keep both relations true for a while; ambiguity persists to the end and yields `-1`.
