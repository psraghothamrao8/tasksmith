# Tasksmith runner: one image, needs only Docker on the host (Linux, macOS or Windows).
#   docker build -t tasksmith .
#   docker run --rm --privileged -v "$PWD/out:/out" tasksmith replay      # no API key needed
# The container runs its own Docker daemon (Docker-in-Docker), so Harbor and the
# pipeline see ordinary local paths and nothing depends on the host's filesystem layout.
FROM python:3.12-slim-bookworm

COPY --from=docker:28-dind /usr/local/bin/ /usr/local/bin/
COPY --from=docker:28-dind /usr/local/libexec/docker/cli-plugins/ /usr/local/libexec/docker/cli-plugins/
RUN apt-get update \
 && apt-get install -y --no-install-recommends git iptables ca-certificates procps \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/tasksmith
COPY pyproject.toml README.md LICENSE ./
COPY tasksmith ./tasksmith
RUN pip install --no-cache-dir -e ".[harbor]"
COPY llm_cache ./llm_cache
COPY runs/sample ./runs/sample
COPY docker/entrypoint.sh /usr/local/bin/tasksmith-entrypoint
RUN chmod +x /usr/local/bin/tasksmith-entrypoint

VOLUME ["/var/lib/docker", "/out"]
ENTRYPOINT ["tasksmith-entrypoint"]
CMD ["help"]
