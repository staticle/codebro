Find the longest contiguous subarray whose element product is positive. Zeros destroy every product, and the sign depends only on the parity of negative numbers, so the product itself never needs to be computed. The trap is enumerating subarrays and multiplying: that is `O(n^2)` and overflows quickly. The reference keeps two lengths per ending index.

## Approach

- `pos[i]`: length of the longest subarray ending at `i` with positive product.
- `neg[i]`: length of the longest subarray ending at `i` with negative product.
- Base case `i = 0`: `pos[0] = 1` if `nums[0] > 0`, `neg[0] = 1` if `nums[0] < 0`.
- If `nums[i] > 0`: `pos[i] = pos[i-1] + 1`, and `neg[i] = neg[i-1] + 1` when `neg[i-1] > 0`, else `0`.
- If `nums[i] < 0`: `pos[i] = neg[i-1] + 1` when `neg[i-1] > 0`, else `0`, and `neg[i] = pos[i-1] + 1`.
- If `nums[i] == 0`: both are `0`.
- Track the maximum `pos[i]` seen.

```text
pos[0] = (nums[0] > 0) ? 1 : 0
neg[0] = (nums[0] < 0) ? 1 : 0
ans = pos[0]
for i = 1 to n-1:
    if nums[i] > 0:
        pos[i] = pos[i-1] + 1
        neg[i] = neg[i-1] > 0 ? neg[i-1] + 1 : 0
    else if nums[i] < 0:
        pos[i] = neg[i-1] > 0 ? neg[i-1] + 1 : 0
        neg[i] = pos[i-1] + 1
    else:
        pos[i] = 0; neg[i] = 0
    ans = max(ans, pos[i])
return ans
```

Every subarray ending at `i` either is `[i]` alone or is a subarray ending at `i-1` extended by `nums[i]`. Multiplying by a positive keeps the sign, a negative flips it, and zero makes it zero. For a fixed sign, only the longest subarray matters: any extension is eligible regardless of length, and a longer one always yields a longer result. The transitions enumerate exactly these cases, so by induction `pos[i]` and `neg[i]` are correct, and `ans` is the best over all ending positions.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(n)` for the two arrays; two rolling variables reduce it to `O(1)`.

## Edge cases

- All zeros: the answer is `0`.
- A single negative number: `neg` is set but `ans` stays `0`.
- Zeros between runs: both states reset, so subarrays never cross a zero.
- `[1,-2,-3,4]`: the whole array has a positive product.
- Overflow: no products are computed, only signs and lengths.
