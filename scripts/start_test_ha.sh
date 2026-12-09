#!/usr/bin/env bash
# Only a disposable local test instance. Does not touch production HA config.
set -euo pipefail
repo_root="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
fixture_root="${ADO_TEST_CONFIG:-/workspace/ado-ha}"
venv_root="${ADO_TEST_VENV:-/workspace/ado-venv}"
mkdir -p "$fixture_root/custom_components"
if [ ! -e "$fixture_root/configuration.yaml" ]; then
  cat > "$fixture_root/configuration.yaml" <<'YAML'
homeassistant:
  name: ADO Test Home
  latitude: 22.3
  longitude: 114.2
  elevation: 0
  unit_system: metric
  time_zone: Asia/Hong_Kong
frontend:
http:
  server_host: 0.0.0.0
  server_port: 8123
config:
YAML
fi
component="$fixture_root/custom_components/ado_smart_branding"
if [ ! -e "$component" ]; then
  ln -s "$repo_root/custom_components/ado_smart_branding" "$component"
fi
export XDG_CACHE_HOME="${XDG_CACHE_HOME:-/workspace/.cache}"
export UV_CACHE_DIR="${UV_CACHE_DIR:-/workspace/.cache/uv}"
exec "$venv_root/bin/hass" -c "$fixture_root"
