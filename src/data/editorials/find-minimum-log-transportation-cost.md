Two logs of lengths n and m must be loaded onto three trucks, each truck carrying at most k, and cutting a log x into pieces a and x-a costs `a * (x - a)`. Since n, m ≤ 2k and transport is guaranteed, the answer collapses to a closed form. The trap is to simulate cuts or to assume the cheaper cut always halves the log - neither is needed.

## The key observation

If `max(n, m) <= k`, both logs fit whole and the cost is 0. Otherwise the longer log x > k cannot ride in one truck, so at least one cut is unavoidable. Because x ≤ 2k, cutting once into k and x-k already leaves both pieces ≤ k, so the optimum is the cheapest single cut. For a cut into a and x-a to be transportable, both pieces must be ≤ k, i.e. a lies in [x-k, k]; the cost `a(x-a)` is a concave parabola in a, so its minimum over that interval is at an endpoint: `k(x-k)`.

The "always possible" guarantee also implies at most one log exceeds k: if both did, each would need at least two pieces and four pieces can never fit three trucks. So there is never a case where both logs need cutting.

## Approach

- Take `x = max(n, m)`.
- If `x <= k`, return 0 - every log fits untouched.
- Otherwise return `k * (x - k)`: cut x into k and x-k, send the other log whole, one truck per piece.

```text
x = max(n, m)
if x <= k:
    return 0
return k * (x - k)
```

When x > k at least one cut is necessary, and any transportable cut of x into a and x-a satisfies a ≤ k and x-a ≤ k, so its cost is at least the minimum of `a(x-a)` over [x-k, k]. That minimum is `k(x-k)` because the parabola is concave and its minimum over an interval lies at an endpoint. The cut into k and x-k attains the bound and the shorter log fits whole, so the value is both a lower bound and achievable - the optimum.

## Complexity

- **Time:** O(1) - one comparison and one multiplication.
- **Space:** O(1).

## Edge cases

- Both logs ≤ k: answer 0, including when a log is exactly k.
- x = 2k: cut into k + k, cost k².
- x = k + 1: cut into k and 1, cost k.
- n = m > k: impossible with three trucks (four pieces needed), so the input guarantee excludes it.
- The shorter log equal to k: it takes one truck uncut.
