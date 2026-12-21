One operation picks an index `i` and any non-negative `x`, replacing `nums[i]` with `nums[i] AND (nums[i] XOR x)`. The operation can be repeated any number of times, and the goal is the largest possible XOR of the whole array. The expression looks complicated, but the key is to read it bit by bit: `AND` with `nums[i]` means a bit can only survive if `nums[i]` already had it, and `XOR x` can independently flip each of those bits, so the outcome is an arbitrary submask of `nums[i]`. No operation can ever create a bit that was not already present in that element.

## The key observation

The answer is simply the bitwise OR of all elements. For an upper bound, every element at every moment is a submask of its original value, so the XOR - which only has a bit set when an odd number of elements have it - can never contain a bit absent from every element, and the OR is exactly the set of bits that appear somewhere. For the lower bound, for each bit of the OR choose one element that contains it as its "owner" and reduce that element to the mask of the bits it owns (a valid submask), while reducing all other elements to zero. Each bit is then set in exactly one element, so the XOR of the array equals the OR.

## Approach

- Fold bitwise OR over the array and return the result.
- No explicit simulation of operations is needed; the two bounds above meet.

```text
ans = 0
for x in nums:
    ans |= x
return ans
```

The construction in the observation is always realizable: each element can be turned into any submask of itself with a single operation (choose `x` to flip the unwanted set bits to `0` and keep the wanted ones), and repeated operations cannot grow it, so the maximum XOR is attained and cannot be exceeded. Hence `OR(nums)` is both achievable and optimal.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)`.

## Edge cases

- A single element: the best XOR is the element itself, since its bits cannot be created.
- All zeros: the OR is `0`, and the only possible XOR is `0`.
- Duplicate elements: their XOR cancels, but one copy can be zeroed while the other keeps the needed bits, so the OR is still achieved.
- Values up to 10^8 fit comfortably in a 32-bit integer, so no special width handling is required.
- Bits already set in several elements cause no trouble; ownership is assigned to just one of them.
