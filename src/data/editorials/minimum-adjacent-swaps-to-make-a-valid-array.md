An array is valid when some occurrence of its minimum sits at index 0 and some occurrence of its maximum sits at index `n-1`. Only adjacent swaps are allowed; return the minimum number of them, with `n <= 10^5`. The naive trap is simulating swaps or testing candidate occurrences one by one - but an adjacent swap moves an element exactly one position, so the cost of moving one element is simply the distance, and only the chosen positions matter.

## The key observation

Bringing a minimum at index `i` to the front costs exactly `i` swaps. Bringing a maximum at index `j` to the back costs exactly `n-1-j`. The leftmost minimum and the rightmost maximum minimize those two costs independently. The only interaction is when the minimum starts to the right of the maximum (`i > j`): the two movements cross, and the single swap that exchanges them advances both at once, saving one.

## Approach

- One pass finds `i`, the leftmost minimum (replace on a smaller value, or on an equal value at an earlier index), and `j`, the rightmost maximum.
- If `i == j`, every element is equal, so return `0`.
- Otherwise return `i + (n - 1 - j) - (i > j ? 1 : 0)`.

```text
i = 0; j = 0
for k = 0 to n - 1:
    if nums[k] < nums[i] or (nums[k] == nums[i] and k < i): i = k
    if nums[k] > nums[j] or (nums[k] == nums[j] and k > j): j = k
if i == j: return 0
return i + (n - 1 - j) - (i > j ? 1 : 0)
```

Lower bound: the minimum that ends at the front crossed all `i` elements initially left of the leftmost minimum, so at least `i` swaps; the maximum that ends at the back crossed all `n-1-j` elements to its right, so at least `n-1-j`. If `i > j`, one swap exchanged the two chosen elements and counts toward both, so at least `i + n-1-j - 1` swaps are needed. Upper bound: slide the minimum left `i` times and the maximum right `n-1-j` times, performing their crossing swap first when `i > j`; no other element blocks these moves, since everything else simply shifts aside. The bounds coincide, so the formula is exact.

## Complexity

- **Time:** `O(n)` - a single scan.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: `i == j`, returns `0`.
- All elements equal: the leftmost minimum is index 0 and the rightmost maximum is index `n-1`, so the cost is `0`.
- Duplicates of the min/max: the leftmost min and rightmost max are the optimal occurrences.
- Already valid array: `0`.
- `nums = [3,3,1]`: `i = 2`, `j = 1`, answer `2 + 1 - 1 = 2`.
- `nums = [9]`: `0`.
