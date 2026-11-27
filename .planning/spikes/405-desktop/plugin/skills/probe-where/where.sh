#!/bin/sh
# Phase 405 slice 0: the probe-where skill script (legs SP1c, SP3).
# POSIX sh. Prints only labels, yes or no, env key names and a sha256 prefix.
# Never a path, a user name, a host name or an env value (the entrypoint and
# the remote flag are printed under the label rule). No network.
# Hash recipe: sha256 of the lowercase string, first 12 hex characters.

mos405_label() {
  v=$1
  if [ -z "$v" ]; then printf 'null'; return; fi
  if [ "${#v}" -gt 32 ]; then printf 'other'; return; fi
  case $v in
    *[!A-Za-z0-9_-]*) printf 'other' ;;
    *) printf '%s' "$v" ;;
  esac
}

mos405_sha12() {
  if command -v sha256sum >/dev/null 2>&1; then
    printf '%s' "$1" | sha256sum | cut -c1-12
  elif command -v shasum >/dev/null 2>&1; then
    printf '%s' "$1" | shasum -a 256 | cut -c1-12
  elif command -v openssl >/dev/null 2>&1; then
    printf '%s' "$1" | openssl dgst -sha256 | sed 's/^.*= *//' | cut -c1-12
  else
    printf 'none'
  fi
}

if [ -n "${CLAUDE_PLUGIN_ROOT:-}" ]; then echo "plugin_root_set=yes"; else echo "plugin_root_set=no"; fi

mos405_host=$( (uname -n 2>/dev/null || hostname 2>/dev/null) | tr 'A-Z' 'a-z')
if [ -n "$mos405_host" ]; then
  mos405_hh=$(mos405_sha12 "$mos405_host")
  case $mos405_hh in
    *[!0-9a-f]*|'') mos405_hh=none ;;
  esac
  echo "host_hash=$mos405_hh"
else
  echo "host_hash=none"
fi
unset mos405_host

echo "os=$(uname -s 2>/dev/null || echo unknown)"

# Names only: awk ENVIRON gives the keys, so a value never reaches the output.
mos405_names=$(awk 'BEGIN { for (k in ENVIRON) print k }' 2>/dev/null \
  | grep -E '^[A-Za-z_][A-Za-z0-9_]*$' \
  | grep -E 'CLAUDE|ANTHROPIC|MCP|CODE_|REMOTE|SANDBOX|CLOUD|IS_' \
  | sort | tr '\n' ',' | sed 's/,$//')
echo "env_names=$mos405_names"

echo "entrypoint=$(mos405_label "${CLAUDE_CODE_ENTRYPOINT:-}")"
# GUESS on the name CLAUDE_CODE_REMOTE (leg SP3).
echo "remote_flag=$(mos405_label "${CLAUDE_CODE_REMOTE:-}")"

if [ -d "${HOME:-/nonexistent}/.mindrian" ]; then echo "home_has_mindrian=yes"; else echo "home_has_mindrian=no"; fi
if [ -d "${HOME:-/nonexistent}/MindrianRooms" ]; then echo "home_has_rooms=yes"; else echo "home_has_rooms=no"; fi
