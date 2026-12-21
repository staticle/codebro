There are $n$ orders, each contributing a pickup $P_i$ and a delivery $D_i$, and we count sequences of the $2n$ events in which every delivery comes after its own pickup. The answer is taken modulo $10^9 + 7$ and $n \le 500$. Brute force is out immediately: there are $(2n)!$ orderings of labeled events, and even a subset DP over orders is unnecessary because the count has a simple product form.

## The key observation

Build a valid sequence order by order. Suppose a valid sequence of the first $i-1$ orders is fixed - $2i - 2$ events. Insert $P_i$ and $D_i$ into it. There are $(2i-1)(2i)$ ways to insert two distinguishable events into a sequence (a slot for the first, then a slot for the second among one more position), and exactly half of them place $P_i$ before $D_i$ by symmetry. So each arrangement extends in $\frac{(2i-1)(2i)}{2} = i(2i-1)$ ways.

## Approach

Multiply the extension factors for $i = 2, \ldots, n$, reducing modulo $10^9+7$ at each step. The base case $n = 1$ has the single sequence $(P_1, D_1)$.

```text
MOD = 10^9 + 7
f = 1
for i in 2..n:
    f = f * i * (2*i - 1) mod MOD
return f
```

Equivalently the answer is $(2n)! / 2^n$: of all $(2n)!$ orderings of the labeled events, each pair is in the correct relative order in exactly half, independently, giving $4!/4 = 6$ for $n = 2$ and $6!/8 = 90$ for $n = 3$.

Deleting $P_i$ and $D_i$ from any valid sequence of $i$ orders leaves a valid sequence of $i-1$ orders, so the construction covers every sequence exactly once: each sequence of $i$ orders maps to a unique predecessor, and the $i(2i-1)$ extensions per predecessor are distinct. By induction $f(i) = i(2i-1) f(i-1)$ counts all valid sequences of $i$ orders.

## Complexity

- **Time:** $O(n)$ - one multiplication per order.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: the loop does not run and returns 1.
- Large `n`: with `f` already reduced, `f * i * (2i - 1)` stays below $5 \cdot 10^{14}$, so reducing modulo at every step keeps each product well inside 64 bits.
- No order can have its delivery before its pickup, which the factor $i(2i-1)$ enforces by construction.
