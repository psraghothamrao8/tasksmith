#!/bin/sh
# Starts a private Docker daemon, then runs a Tasksmith command.
set -e
if ! docker info >/dev/null 2>&1; then
  (dockerd --host=unix:///var/run/docker.sock >/var/log/dockerd.log 2>&1 &)
  i=0
  until docker info >/dev/null 2>&1; do
    i=$((i+1)); if [ "$i" -gt 60 ]; then echo "dockerd did not start (did you pass --privileged?)"; tail -20 /var/log/dockerd.log; exit 1; fi
    sleep 1
  done
fi
cmd="${1:-help}"; [ $# -gt 0 ] && shift
case "$cmd" in
  replay)      exec tasksmith run --backend replay --out /out/replay "$@" ;;
  live)        exec tasksmith run --backend "${TASKSMITH_BACKEND:-gemini}" --out /out/live --cache /out/llm_cache_live "$@" ;;
  scorecard)   exec tasksmith scorecard "${1:-runs/sample}" ;;
  adversarial) exec tasksmith adversarial "${1:-/out/replay}" ;;
  shell)       exec /bin/bash ;;
  help)        echo "usage: docker run --rm --privileged -v \$PWD/out:/out tasksmith {replay|live|scorecard [run]|adversarial [run]|shell|<any tasksmith args>}"; exec tasksmith --help ;;
  *)           exec tasksmith "$cmd" "$@" ;;
esac
