We must design `encode(longUrl)` and `decode(shortUrl)` so that decoding an encoded URL returns the original. No specific shortening scheme is required, which is the important freedom: the short URL does not have to carry the information itself, because both methods live in the same object. The naive trap is trying to make the short string self-contained - truncating, compressing, or hashing the URL - which either loses information or needs collision handling. Another trap is assuming every URL is unique: the same long URL may be encoded twice, and both short URLs must still decode correctly.

## Approach

The reference keeps state instead of encoding data:

- A map from string keys to long URLs, and a counter `idx`.
- `encode` increments the counter, uses its decimal string as the key, stores `key -> longUrl`, and returns a fixed domain (`https://tinyurl.com/`) followed by the key.
- `decode` splits the short URL on `/`, takes the last segment as the key, and returns the mapped URL (or `''` when the key is unknown).

```text
map = {}
idx = 0
domain = 'https://tinyurl.com/'

encode(longUrl):
    idx += 1
    key = str(idx)
    map[key] = longUrl
    return domain + key

decode(shortUrl):
    key = last segment of shortUrl.split('/')
    return map[key] or ''
```

The counter guarantees a fresh key for every call, so encoding the same URL twice produces two entries that both point back to it - no overwrite and no aliasing problem. The short URL is `domain + key`, and since the domain ends with `/` and the key contains no `/`, splitting on `/` and taking the last segment recovers exactly the key. Round trip: `decode(encode(url))` looks up the entry just written, which is `url`. Uniqueness of keys is what makes the lookup unambiguous.

## Complexity

- **Time:** `O(1)` expected per call for the hash-map operation, plus `O(L)` to copy or return the stored URL string of length `L`.
- **Space:** `O(sum of stored URL lengths)` across all encoded URLs, since every encoded URL is retained.

## Edge cases

- Long URLs full of slashes, query strings, or fragments: only the last path segment of the *short* URL is parsed, so they are stored and returned verbatim.
- The same URL encoded twice: two keys, both decode correctly.
- `decode` called with a key that was never issued: the reference returns `''`.
- A URL ending in `/`: unaffected, because the key is appended after the domain, not derived from the long URL.
- Many encodes: the counter keeps growing, and keys remain unique.
