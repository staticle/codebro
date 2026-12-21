We must assign each requested folder name an actual unique name: when `names[i]` was already taken, the system appends `(k)` with the smallest positive `k` that keeps it unique, and that generated name is itself reserved for later requests. The trap is the interaction between generated and literal names: with `["gta", "gta(1)", "gta"]`, the third request cannot become `gta(1)` because that name was literally taken earlier, so it must be `gta(2)`. Rescanning `k` from `1` on every collision turns this into quadratic work when one base repeats many times.

## Approach

- Keep one hash map `d` that serves two roles: a key that is an assigned name marks it reserved, and the entry for a base name stores the next suffix worth trying.
- For each requested name: if it is already in `d`, read the cached counter `k` and probe `name(k)` upward until a free name is found.
- Store the advanced counter back under the base name, assign the generated name, and finally mark the assigned name reserved.

```text
d = {}
for i, name in enumerate(names):
    if name in d:
        k = d[name]
        while name + "(" + k + ")" in d:
            k += 1
        d[name] = k + 1
        names[i] = name + "(" + k + ")"
    d[names[i]] = 1
return names
```

The invariant is that after each step `d` holds exactly the assigned names, and the counter cached for a base is a lower bound on its smallest free suffix. Names are never released, so once a suffix is taken it stays taken and the counter never needs to go backwards: probing resumes where the previous request stopped instead of restarting from `1`. The while loop therefore returns the smallest positive `k` that is currently free, which is exactly the naming rule. Each iteration of the while loop consumes a suffix that is permanently reserved, so across all requests for one base the loop runs at most as many times as there are assigned names - the total work is linear in the input up to hashing.

## Complexity

- **Time:** `O(n * L)` expected - each request does constant hashing of strings of length at most `L`, and the probes are amortized across the input.
- **Space:** `O(n * L)` for the reserved names in the map.

## Edge cases

- Repeated identical names: `["a", "a", "a"]` becomes `a`, `a(1)`, `a(2)`.
- A literal name that looks generated, such as `pes(2019)`, is reserved like any other and can block a suffix.
- A generated name can collide with a literal one that appears later or earlier; the map check handles both orders.
- All names distinct: returned unchanged.
- A single name: returned unchanged.
