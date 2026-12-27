#!/usr/bin/env python3
"""Compiles every generated program in /fixtures with its native toolchain.

`MODE=run` instead executes each entry's `command` and writes the captured
stdout/stderr to /results/<language>/<slug>.json, which the ingestion verifier
parses. Entries run in parallel (`JOBS` controls the worker count).
"""

import json
import os
import shutil
import shlex
import signal
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

ROOT = "/fixtures"
RESULTS = "/results"

# Cap on captured output per program. A solution that prints an enormous
# structure (a million-element list per case) would otherwise write a result
# file larger than the verifier can read; it retries the cases after the cut in
# small repair chunks.
MAX_OUTPUT = 64 * 1024 * 1024


def clip(text):
    """Truncates captured output to MAX_OUTPUT characters."""
    if not text:
        return ""
    if len(text) <= MAX_OUTPUT:
        return text
    return text[:MAX_OUTPUT] + "\n[output truncated]\n"


# One command per check id; each runs in the entry's directory.
#
# Elixir and Erlang check more than the template: their harness scripts are
# part of the program the workers run, so a harness-level syntax error (a
# keyword list in the wrong place, a self-referencing anonymous function) or a
# harness crash has to fail here too. The scripts run the stub solution; the
# harness rescues per-case errors, so a stub that does not solve the problem
# still exits cleanly - only a broken harness fails the check.
COMMANDS = {
    "c": ["clang", "-std=c17", "-fsyntax-only", "Main.c"],
    "cpp": ["clang++", "-std=c++20", "-fsyntax-only", "Main.cpp"],
    "java": ["javac", "-d", "out", "Main.java"],
    "kotlin": ["kotlinc-js", "Main.kt", "-Xuse-deprecated-legacy-compiler", "-output", "out.js"],
    "python": ["python3", "-m", "py_compile", "Main.py"],
    "javascript": ["node", "check.cjs"],
    "csharp": ["dotnet", "build", "Main.csproj", "--nologo", "-v", "q"],
    "go": ["go", "build", "-o", os.devnull, "Main.go"],
    "rust": ["rustc", "--edition", "2021", "--emit=metadata", "-o", "out.rmeta", "Main.rs"],
    "ruby": ["ruby", "-c", "Main.rb"],
    "php": ["php", "-l", "Main.php"],
    "dart": ["dart", "compile", "exe", "Main.dart", "-o", "out.bin"],
    "scala": ["scalac", "-d", "out", "Main.scala"],
    "elixir": "elixirc -o out Main.ex && elixir --erl '-pa /opt/jason/ebin' run.exs",
    "erlang": "erlc -o out solution.erl codebro_fast_harness.erl && escript run.escript",
    "racket": ["raco", "make", "Main.rkt"],
    "swift": ["swiftc", "-typecheck", "Main.swift"],
}


def selected(entry, languages, slugs):
    if languages and entry["language"] not in languages:
        return False
    if slugs and entry["slug"] not in slugs:
        return False
    return True


def run_entry(entry):
    """Runs one entry's command in a temporary copy of its directory."""
    label = f'{entry["language"]}/{entry["slug"]}'
    directory = os.path.join(ROOT, entry["dir"])
    timeout = entry.get("timeout", 600)
    with tempfile.TemporaryDirectory() as work:
        shutil.copytree(directory, work, dirs_exist_ok=True)
        os.makedirs(os.path.join(work, "out"), exist_ok=True)
        # The command runs in its own session: `sh -c` forks the real program,
        # and killing only `sh` would leave a runaway (a looping solution that
        # keeps allocating) alive for the rest of the container's life.
        process = subprocess.Popen(
            ["sh", "-c", entry["command"]],
            cwd=work,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            errors="replace",
            start_new_session=True,
        )
        try:
            stdout, stderr = process.communicate(timeout=timeout)
            return {
                "language": entry["language"],
                "slug": entry["slug"],
                "stdout": clip(stdout),
                "stderr": clip(stderr),
                "exitCode": process.returncode,
                "timedOut": False,
            }
        except subprocess.TimeoutExpired:
            # Kill the whole process group, then reap it so the pipes close.
            try:
                os.killpg(process.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            stdout, stderr = process.communicate()
            return {
                "language": entry["language"],
                "slug": entry["slug"],
                "stdout": clip(stdout),
                "stderr": clip(f"timed out after {timeout}s\n{stderr or ''}"),
                "exitCode": -1,
                "timedOut": True,
            }
        except Exception as error:  # noqa: BLE001 - report the failure, keep going
            try:
                os.killpg(process.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            process.communicate()
            return {
                "language": entry["language"],
                "slug": entry["slug"],
                "stdout": "",
                "stderr": str(error),
                "exitCode": -1,
                "timedOut": False,
            }


def write_result(result):
    directory = os.path.join(RESULTS, result["language"])
    os.makedirs(directory, exist_ok=True)
    path = os.path.join(directory, f'{result["slug"]}.json')
    with open(path, "w", encoding="utf-8") as target:
        json.dump(result, target)
    return result


def run_all(entries, jobs):
    shutil.rmtree(RESULTS, ignore_errors=True)
    os.makedirs(RESULTS, exist_ok=True)
    failures = 0
    with ProcessPoolExecutor(max_workers=jobs) as pool:
        for result in pool.map(run_entry, entries):
            write_result(result)
            status = "TIMEOUT" if result["timedOut"] else ("OK" if result["exitCode"] == 0 else "FAIL")
            if status != "OK":
                failures += 1
            print(f'{status} {result["language"]}/{result["slug"]}', flush=True)
    print(f"\n{len(entries) - failures}/{len(entries)} programs ran", flush=True)
    return 0


def check_all(entries):
    failures = []
    for entry in entries:
        label = f'{entry["language"]}/{entry["slug"]}'
        command = COMMANDS[entry["check"]]
        # A command is either an argv list or a shell string (for checks that
        # chain steps); both run through `sh -c`.
        shell = command if isinstance(command, str) else shlex.join(command)
        directory = os.path.join(ROOT, entry["dir"])
        try:
            # The fixture mount is read-only; compilers write next to the source.
            with tempfile.TemporaryDirectory() as work:
                shutil.copytree(directory, work, dirs_exist_ok=True)
                os.makedirs(os.path.join(work, "out"), exist_ok=True)
                os.makedirs(os.path.join(work, "out-ir"), exist_ok=True)
                result = subprocess.run(
                    ["sh", "-c", shell],
                    cwd=work,
                    capture_output=True,
                    text=True,
                    errors="replace",
                    timeout=600,
                )
        except subprocess.TimeoutExpired:
            failures.append((label, f"timed out after 600s: {shell}"))
            print(f"FAIL {label} (timeout)", flush=True)
            continue
        if result.returncode == 0:
            print(f"PASS {label}", flush=True)
            continue
        output = (result.stdout + result.stderr).strip()
        failures.append((label, output))
        print(f"FAIL {label}", flush=True)

    for label, output in failures:
        print(f"\n===== {label} =====")
        print(output[:8000])
    print(f"\n{len(entries) - len(failures)}/{len(entries)} programs compiled")
    return 1 if failures else 0


def main():
    languages = {item for item in os.environ.get("TEMPLATE_FILTER", "").split(",") if item}
    slugs = {item for item in os.environ.get("TEMPLATE_SLUG", "").split(",") if item}
    mode = os.environ.get("MODE", "check")
    with open(os.path.join(ROOT, "manifest.json"), encoding="utf-8") as source:
        entries = json.load(source)["entries"]
    entries = [entry for entry in entries if selected(entry, languages, slugs)]
    if mode == "run":
        jobs = max(1, int(os.environ.get("JOBS", "1")))
        return run_all(entries, jobs)
    return check_all(entries)


if __name__ == "__main__":
    sys.exit(main())
