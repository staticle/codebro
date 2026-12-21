A music player has `n` distinct songs and must produce a playlist of exactly `goal` plays. Every song must appear at least once, and a song may be played again only after `k` other songs have played in between. Count valid playlists modulo $10^9+7$, with `0 <= k < n <= goal <= 100`.

The naive trap is enumeration: there are up to $100^{100}$ candidate sequences, and checking the cooldown on each is hopeless. Even "count permutations, then sprinkle repeats" overcounts, because the cooldown depends on the order of the recent plays, not just on how often each song was used. The state that matters is the pair (playlist length, number of distinct songs used so far).

## Approach

Let $f[i][j]$ be the number of valid playlists of length $i$ using exactly $j$ distinct songs, with $f[0][0] = 1$ for the empty playlist.

Appending the $i$-th song splits into two disjoint cases:

- The new song has never been played: from $f[i-1][j-1]$ there are $n-(j-1) = n-j+1$ choices, giving $f[i-1][j-1](n-j+1)$.
- The new song is a repeat: from $f[i-1][j]$, the last `k` songs are all distinct - a repeat needs `k` other songs in between, so no song can occur twice within the last `k` plays - hence exactly `k` of the `j` used songs are blocked and $j-k$ are legal. This term exists only when $j > k$.

Summing both cases modulo $10^9+7$ fills the table row by row, and $f[goal][n]$ is the answer, since requiring all `n` songs at the end encodes "every song at least once".

```text
f = (goal+1) x (n+1) table of zeros
f[0][0] = 1
for i in 1 .. goal:
    for j in 1 .. n:
        f[i][j] = f[i-1][j-1] * (n - j + 1)
        if j > k:
            f[i][j] += f[i-1][j] * (j - k)
        f[i][j] %= MOD
return f[goal][n]
```

The invariant is that $f[i][j]$ counts exactly the length-$i$ playlists with $j$ distinct songs that respect the cooldown. Each such playlist ends in either a first play (drop it: a valid length-$(i-1)$ playlist with $j-1$ songs, times $n-j+1$ choices for the new song) or a repeat (drop it: a valid length-$(i-1)$ playlist with $j$ songs, times $j-k$ choices, because the last `k` songs are distinct and unavailable). The cases are disjoint and exhaustive, so the recurrence neither misses nor double counts. A length-`goal` playlist using all `n` songs is precisely one satisfying both requirements.

## Complexity

- **Time:** $O(goal \cdot n)$ - one constant-time transition per table cell.
- **Space:** $O(goal \cdot n)$ for the table; it could be rolled to $O(n)$ since each row depends only on the previous one.

## Edge cases

- `k = 0`: repeats are always allowed and the repeat factor is `j`, any used song.
- `k = 1, n = 2, goal = 3`: only `[1,2,1]` and `[2,1,2]`, answer 2.
- `n = goal`: only permutations survive for any `k`, e.g. 6 for `n = 3`.
- `k >= j`: no repeat is possible in that state, only the new-song term remains.
- `n = 1, goal = 1`: $f[1][1] = 1$.
- Counts are reduced modulo $10^9+7$ after every cell, so they never overflow.
