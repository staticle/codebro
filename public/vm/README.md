# VM assets (`public/vm`)

The VM engine and the debugger boot a real Linux guest with
[unkernel](https://www.npmjs.com/package/unkernel) (Linux-in-WASM). The kernel
and the distro image are large, so they are **not committed**; this directory
is gitignored except for this README and `.gitkeep`.

## What is served

| Path | Contents |
| --- | --- |
| `/vm/unkernel.wasm` | The kernel + base initramfs, copied from `node_modules/unkernel/dist/unkernel.wasm`. |
| `/vm/<name>.erofs` | The distro image (aarch64 user space: shell, package manager, toolchains). |
| `/vm/distros.json` | `{ "default": "<name>", "files": { "<name>": "<name>.erofs" }, "versions": { "<name>": "<hash>" } }` (written by the VM scripts). |

`versions` holds a short content hash per asset (distro names plus
`unkernel`). The app appends it as `?v=<hash>`, because `/vm/*` is cached
immutably for a year: a rebuilt image under the same file name would otherwise
never reach a browser that already downloaded the old one.

The SDK's own richer index (`{ abi, base, distros: [{ name, file, … }] }`) is
also accepted when `files` is absent.

## Fetching them

```bash
UNKERNEL_DISTRO_URL=https://…/debian.erofs npm run fetch:vm
```

`scripts/fetch-vm-assets.mjs` copies the kernel out of the npm package,
downloads the distro image once (or keeps an existing one) and writes
`distros.json`. A local image works too: drop it at
`public/vm/<name>.erofs` and run the script (or write `distros.json` yourself).

## Fat image (everything preinstalled)

`npm run build:vm` boots the stock distro once with the apt mirror, installs
every package the mirror indexes, exports the merged root file system and
packs it into one ext4 distro image:

| Path | Contents |
| --- | --- |
| `/vm/debian-fat.ext4` | The fat distro image (ext4, label `kwroot`). |
| `/vm/debian-fat.json` | Size, sha256, uuid, package list, skipped packages and the tool report. |
| `/vm/distros.json` | Updated so `debian-fat` is the default distro. |

Because the package list is the mirror's `Packages` index, a branch that adds
packages with `npm run fetch:apt -- …` is picked up on the next build with no
manifest to edit. Packages whose dependencies the partial mirror cannot
satisfy are dropped (and listed in the metadata) instead of failing the
build.

The build needs the kernel, the stock distro and the mirror (`npm run
fetch:vm`, `npm run fetch:apt -- …`); after that it is offline. The mirror
must also carry `e2fsprogs`, because the guest packs its own image
(`npm run fetch:apt -- e2fsprogs` once). It runs the guest in Node
(`unkernel/node`) with about 2 GiB RAM and one VM at a time:

```bash
npm run build:vm                 # fresh guest install, then pack public/vm/debian-fat.ext4
npm run build:vm -- --reuse      # re-pack the existing scratch data disk (no install)
npm run build:vm -- --keep       # keep the scratch data disk and exported tar
npm run build:vm -- --packages lldb   # install extra Debian packages too
```

Other options: `--name <distro>`, `--out <dir>`, `--build-dir <dir>`,
`--memory <MiB>`, `--disk-gib <GiB>`. The scratch data disk lives in
`node_modules/.cache/codebro-vm-image` unless `--build-dir` says otherwise.

The image is served like any other distro (HTTP Range requests), so the app
boots it lazily and never installs anything in the guest: the debug adapters
and language toolchains are already in the read-only root, and only the small
writable data disk changes at run time. `npm run fetch:vm` keeps an existing
default distro (so the fat image stays selected) and only switches it when
`UNKERNEL_DISTRO_NAME` or `UNKERNEL_DISTRO_URL` is set explicitly.

Before deploying, run `node scripts/sync-vm-index.mjs`: it records each asset's
content hash in `distros.json`, which the app appends as `?v=`. The `/vm/*`
responses are cached immutably for a year, so a rebuilt image under the same
file name would otherwise never reach a browser that already has the old one.


## Runtime overrides

The engine resolves URLs at run time, never at module load:

- `VITE_KERNEL_URL` overrides the kernel URL (default `/vm/unkernel.wasm`,
  versioned from `distros.json`).
- `VITE_DISTRO_URL` overrides the distro URL; otherwise the default entry of
  `/vm/distros.json` is used (with its `?v=` content version).
- `VITE_VM_TIMEOUT_MS` (default `15000`) is the judge limit for one run.
- `VITE_VM_COMPILE_TIMEOUT_MS` (default `60000`) is the limit for a build step.

If the assets are missing the VM is reported as unavailable and a run returns
an error result with an actionable message instead of throwing. In dev, a
missing asset may come back as the SPA's `index.html`; the engine checks the
content (wasm magic / non-HTML) rather than trusting the HTTP status.

## What the engine does with them

- Boots one shared guest lazily, in a Web Worker where the platform supports
  it (`worker: true`), otherwise inline.
- In worker mode the persistent data disk is an OPFS-backed `openDataDisk`
  store (OPFS needs a dedicated worker); the inline fallback opens it with
  `openDataDisk` on IndexedDB. It is named `codebro` and keeps installed
  toolchains across reloads. A small provisioning script seeds it and writes
  a toolchain report to `/work/.codebro/toolchains.txt`.
- Mounts a `MemoryFs` at `/work` and rewrites `solution.<ext>` and
  `cases.json` before every exec. The guest's 9p mount cache is up to ~1s
  stale, so back-to-back runs wait out that window.

## Languages and toolchains

Racket is the only language routed to the VM by default, and the only one with
an automatic harness. The other recipes are used by the debug track and are
best effort; each one needs its toolchain in the distro.

| Language | File | Build | Run |
| --- | --- | --- | --- |
| Racket | `solution.rkt` | – | `racket` |
| Python3 / Python | `solution.py` | – | `python3 -u` |
| JavaScript | `solution.js` | – | `node` |
| TypeScript | `solution.ts` | `tsc` | `node` |
| C | `solution.c` | `gcc` | binary |
| C++ | `solution.cpp` | `g++` | binary |
| Go | `solution.go` | `go build` | binary |
| Rust | `solution.rs` | `rustc` | binary |
| Java | `solution.java` | `javac` | `java Solution` |
| Kotlin | `solution.kt` | `kotlinc` | `java -jar` |
| C# | `solution.cs` | `mcs` | `mono` |
| Ruby | `solution.rb` | – | `ruby` |
| PHP | `solution.php` | – | `php` |
| Dart | `solution.dart` | – | `dart` |
| Scala | `solution.scala` | `scalac` | `scala Solution` |
| Elixir | `solution.ex` | – | `elixir` |
| Erlang | `solution.erl` | `erlc` | `erl` |
| Swift | `solution.swift` | `swiftc` | binary |

For example, Racket on Debian: `sudo apt-get install -y racket`; on Alpine:
`sudo apk add racket`. A missing toolchain surfaces as an error result that
names the binary and the install command.

## Racket harness

Before writing `solution.rkt` the engine appends a harness (and adds
`#lang racket` when the user's code has no `#lang`). The harness reads
`/work/cases.json`:

```json
{
  "function": "twoSum",
  "params": ["nums", "target"],
  "cases": [{ "id": "case-1", "args": { "nums": "[2,7,11,15]", "target": "9" } }]
}
```

Each argument string is parsed as JSON (JSON arrays become Racket lists) and
falls back to the raw string. For every case the harness calls the problem
function and prints:

```
__CODEBRO_RESULT__ {"caseId":"case-1","status":"ok","actual":"[0,1]"}
__CODEBRO_RESULT__ {"caseId":"case-2","status":"error","message":"…"}
```

The engine compares `actual` with the expected output as JSON (object keys are
sorted, `2` equals `2.00000`), and maps everything into `CaseResult[]`.
Timeout and crash cases without a marker become `timeout` / `error` results.

## Troubleshooting

- **"cannot run the Linux VM"** – the browser needs JSPI. Use Chrome/Edge 137+,
  Firefox 153+ or Safari 27+.
- **"failed to boot"** – check the two asset URLs; the dev/preview server must
  send the cross-origin isolation headers already configured in
  `vite.config.ts`.
- **data disk errors** – another tab may hold the `codebro` data disk; close it
  and reload.
- **toolchain missing** – install it in the guest once (it persists on the data
  disk), then run again.
