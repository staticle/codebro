Given two permutations `A` and `B` of `1..n`, return `C` where `C[i]` counts the values present in both prefixes `A[0..i]` and `B[0..i]`. With `n <= 50` almost anything passes, but the clean way to think about it is in terms of multisets: maintain the two prefixes and intersect them. The naive trap is rescanning both prefixes with nested loops at every step, or double-counting when `A[i] == B[i]`.

## Approach

Keep two frequency maps, `cnt1` for the values seen so far in `A` and `cnt2` for those seen in `B`. After inserting `A[i]` and `B[i]`, the size of the intersection of the two prefix multisets is `sum(min(cnt1[x], cnt2[x]))` over the values in `cnt1`. Because `A` and `B` are permutations, every count is `0` or `1`, so this sum is exactly the number of values that have appeared in both prefixes. Append it to the answer.

```text
cnt1 = empty counter, cnt2 = empty counter
ans = []
for a, b in zip(A, B):
    cnt1[a] += 1
    cnt2[b] += 1
    ans.append(sum(min(v, cnt2[x]) for x, v in cnt1.items()))
return ans
```

After iteration `i`, `cnt1` holds exactly the multiset of `A[0..i]` and `cnt2` that of `B[0..i]` - this is the invariant, maintained by one increment per step. For any two multisets, `|M1 ∩ M2| = Σ_x min(M1[x], M2[x])`, and with permutation counts the intersection holds one copy of each shared value, so the computed sum is precisely `C[i]`. Each entry is therefore appended exactly as defined.

## Complexity

- **Time:** `O(n^2)` worst case - each step scans at most `i + 1` distinct values.
- **Space:** `O(n)` for the counters and the output.

## Edge cases

- `n = 1`: the single value is always common, `C = [1]`.
- `A[i] == B[i]`: the value becomes common at that step, counted once since `min(1, 1) = 1`.
- A value shared at different indices: counted when the later of the two prefixes includes it.
- The last entry is always `n`, since both prefixes then contain everything.
- Because the inputs are permutations, repeated values never complicate the counts.
