Same process as the easy version - `k` times, multiply the minimum (first on ties) by `multiplier` - but now `k` is up to `10^9`, so plain simulation is out. Values reach `10^9` and only the final values modulo `10^9 + 7` are returned. The trap is applying the modulo during the simulation: that destroys the ordering the minimum depends on. The structure to exploit is that after a short transient the process becomes periodic.

## The key observation

Let `m = max(nums)` at the start. Multiplications only increase values, so while the heap minimum is below `m` the operation matters; once every value is at least `m`, the order of future operations is fixed. At that moment all values lie in `[m, m*multiplier)`: nothing above `m*multiplier` can exist because only values below `m` were ever multiplied, and `m*multiplier >= 2m`. Multiplying the current minimum `v_0` gives `v_0*multiplier >= m*multiplier`, larger than every other value, so `v_0` moves to the back; then `v_1` is multiplied, and so on. One full round multiplies every element once and leaves the same relative order scaled by `multiplier`, so the rounds repeat.

## Approach

If `multiplier == 1`, return `nums` immediately - otherwise the minimum never rises above `m` and the loop would never terminate. Otherwise push `(nums[i], i)` into a min-heap and simulate while `k > 0` and the minimum is below `m`. Then drain the heap in order: element `i` receives the extra factor `multiplier^(k // n + (i < k % n))`, applied modulo `10^9 + 7` with fast exponentiation.

```text
if multiplier == 1: return nums
pq = min-heap of (nums[i], i)
m = max(nums)
while k > 0 and pq.top.value < m:
    (x, i) = pq.pop()
    pq.push((x * multiplier, i))
    k -= 1
order = pq elements sorted by (value, index)
for i, (x, idx) in enumerate(order):
    exp = k // n + (i < k % n ? 1 : 0)
    nums[idx] = (x mod MOD) * pow(multiplier, exp, MOD) mod MOD
return nums
```

The simulation phase is literal. For the distribution phase, by the argument above the next `n` operations multiply each heap element exactly once in heap order, and the state afterwards is the same heap scaled by `multiplier` - the cycle repeats. Hence the remaining `k = n*q + r` operations give the `i`-th heap element `q+1` factors when `i < r` and `q` otherwise. Reducing modulo is valid because only the final values are requested.

## Complexity

- **Time:** `O(n log n + T log n + n log k)`, where `T` is the number of simulated operations - each element is multiplied only while below `m`, so `T = O(n log m)`; `log k` per modular exponentiation.
- **Space:** `O(n)` for the heap.

## Edge cases

- `multiplier = 1`: must return early, or the simulation loops forever.
- `n = 1`: after the transient all remaining operations go to the single element.
- All elements equal: the simulation loop stops immediately and the round-robin applies from index order.
- Products before distribution can reach `m * multiplier <= 10^15`, so fixed-width languages need 64-bit heap values.
- `[100000, 2000]`, `k = 2`, `multiplier = 10^6`: 2000 becomes `2*10^9`, the minimum is then `100000 = m`, and the last operation adds one extra factor to the first heap element.
- Never apply the modulo during the simulation - it would corrupt the minimum ordering.
