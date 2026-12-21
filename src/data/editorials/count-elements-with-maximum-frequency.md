Every element value has a frequency, and we want the sum of the frequencies of the values that occur most often - that is, if `m` distinct values share the maximum frequency `f`, the answer is `m * f`. With `n <= 100` and values `<= 100` almost anything is fast enough; the classic trap is to return the *number* of elements that have the maximum frequency instead of the *total* frequency they represent.

## Approach

- Count occurrences of every value. A `101`-slot array indexed by value is enough; a hash map generalizes.
- Scan the counts once, maintaining `mx` (best frequency seen) and `ans`:
  - if `cnt > mx`: `mx = cnt`, `ans = cnt`;
  - else if `cnt == mx`: `ans += cnt`.
- Return `ans`.

```text
cnt = frequency table of nums
mx = -1
ans = 0
for f in cnt.values():
    if f > mx:
        mx = f
        ans = f
    else if f == mx:
        ans += f
return ans
```

The invariant after processing some values is: `mx` is the largest frequency among them and `ans` is the total frequency of exactly those values whose frequency equals `mx`. When a new frequency `f` arrives, either it is a new maximum - the old contributors no longer qualify, so `ans` is reset to `f` - or it ties the maximum and its whole frequency joins the total, or it is smaller and contributes nothing. At the end every value with the maximal frequency has been added exactly once, which is the requested total.

## Complexity

- **Time:** `O(n + V)` with `V = 101` - one pass to count, one pass over the table.
- **Space:** `O(V)` for the counting array (`O(n)` if a hash map is used).

## Edge cases

- All values distinct: every frequency is `1`, so the answer is `n`.
- A single element: answer `1`.
- All values equal: the answer is `n`.
- Several values tied at the maximum: their frequencies all add, e.g. `[1,2,2,3,1,4]` gives `2 + 2 = 4`.
- Values larger than 100 would break a fixed array, which is the reason to prefer a map when the bound is not guaranteed.
