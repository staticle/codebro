# Fast template/harness compile checks with native toolchains.
#
# The browser runtimes are WASM builds of these compilers; compiling the same
# generated programs natively catches template and driver mistakes in seconds,
# before the final browser run. Build with `npm run test:templates`.
FROM swift:6.0-noble

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    clang g++ golang-go rustc openjdk-21-jdk-headless \
    python3 ruby php-cli erlang elixir racket nodejs npm \
    unzip curl ca-certificates xz-utils libicu74 \
 && rm -rf /var/lib/apt/lists/*

# Kotlin/JS compiler: the Kotlin harness uses `js()` and `dynamic`. The K2 JS
# backend (2.x) crashes on `dynamic` casts; 1.8 still ships the classic JS
# backend, which compiles them.
RUN curl -fsSL -o /tmp/kotlin.zip \
      https://github.com/JetBrains/kotlin/releases/download/v1.8.22/kotlin-compiler-1.8.22.zip \
 && unzip -q /tmp/kotlin.zip -d /opt \
 && rm /tmp/kotlin.zip \
# The legacy JS backend emits a plain script that reads a global `kotlin`;
# `run.mjs` evaluates this stdlib first so the global exists.
 && cd /opt/kotlinc/lib && unzip -o -q kotlin-stdlib-js.jar kotlin.js

# Scala 3: the harness uses Scala 3 syntax.
RUN curl -fsSL -o /tmp/scala3.zip \
      https://github.com/scala/scala3/releases/download/3.4.2/scala3-3.4.2.zip \
 && unzip -q /tmp/scala3.zip -d /opt \
 && rm /tmp/scala3.zip

RUN curl -fsSL -o /tmp/dart.zip \
      https://storage.googleapis.com/dart-archive/channels/stable/release/latest/sdk/dartsdk-linux-x64-release.zip \
 && unzip -q /tmp/dart.zip -d /opt \
 && rm /tmp/dart.zip

RUN curl -fsSL https://dot.net/v1/dotnet-install.sh -o /tmp/dotnet-install.sh \
 && bash /tmp/dotnet-install.sh --channel 9.0 --install-dir /opt/dotnet \
 && rm /tmp/dotnet-install.sh

ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    GO111MODULE=off \
    PATH="/opt/scala3-3.4.2/bin:/opt/kotlinc/bin:/opt/dart-sdk/bin:/opt/dotnet:${PATH}"

# Jason: the JSON library the Elixir harness scripts call (the browser's
# AtomVM bundle ships its own copy). Compiled with elixirc so the image needs
# no Hex; the run command puts the beams on the code path.
RUN mkdir -p /opt/jason/ebin \
 && curl -fsSL https://github.com/michalmuskala/jason/archive/refs/tags/v1.4.4.tar.gz \
      | tar -xz -C /opt/jason --strip-components=1 \
 && cd /opt/jason && elixirc -o ebin lib/*.ex

COPY run.py /usr/local/bin/run-templates
ENTRYPOINT ["python3", "/usr/local/bin/run-templates"]
