Remove every `val` from `nums` without allocating a second array, and return `k` - the length of the kept prefix. The judge ignores everything after index `k`, but the first `k` elements must be exactly the survivors.

The word "in-place" is the whole constraint: the answer must be written into the input array itself. That suggests a write pointer running behind a read pointer.

## Approach

Keep two indices:

- `read` walks the array once, inspecting every element.
- `write` marks the end of the kept prefix. It only advances when an element survives.

When `nums[read] != val`, copy it to `nums[write]` and increment `write`. When it equals `val`, skip it - the next survivor will overwrite it. Since `write <= read`, the copy never clobbers an element that has not been read yet.

This preserves the relative order of the survivors, which the problem does not require but which is often useful.

A second variant is better when matches are common: when `nums[i] == val`, move the last live element into slot `i` and shrink the live length, without advancing `i`. It does fewer writes but changes the order. Both are `O(n)`.

```text
write = 0
for read from 0 to n - 1:
    if nums[read] != val:
        nums[write] = nums[read]
        write += 1
return write
```

Order-changing variant:

```text
i = 0
live = n
while i < live:
    if nums[i] == val:
        nums[i] = nums[live - 1]
        live -= 1
    else:
        i += 1
return live
```

Invariant after processing `read` elements: `nums[0..write)` contains exactly the non-`val` elements from `nums[0..read)`, in order, and `write` is their count. The step either skips a `val` or appends a survivor at position `write`. At the end `read = n`, so the prefix holds every survivor and `write` equals `k`.

## Complexity

- **Time:** `O(n)` - each element is inspected once.
- **Space:** `O(1)` extra - the writes go into the input array.

## Edge cases

- Empty array: returns `0`.
- Every element equals `val`: `write` never advances, returns `0`.
- No element equals `val`: every element is copied onto itself, returns `n`.
- `val` appears at the end: the write pointer simply stops before it.
