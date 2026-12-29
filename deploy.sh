#!/usr/bin/env bash
# Keep the Nginx + HTTPS upstream already used by tutien on this VPS.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

domain=ans-game.fun
public=https://$domain
project=kalo
runtime=/opt/kalo-runtime
game_project=cuukhe
game_runtime=/opt/cuukhe-runtime
port=5454
local_url=http://127.0.0.1:$port
config=$runtime/.env.deploy
compose_file=$runtime/compose.yaml
export KALO_BIND=127.0.0.1 KALO_PORT=$port KALO_IMAGE=$project-app:current
unset KALO_POSTGRES_PASSWORD KALO_DB_PASSWORD

fail() { echo "Lỗi: $*" >&2; exit 1; }
stack() { docker compose --env-file "$config" -p "$project" -f "$compose_file" "$@"; }
game() { docker compose --env-file /dev/null -p "$game_project" -f "$game_runtime/compose.yaml" "$@"; }

# Use distinct markers so a cached game page or its /health cannot pass.
check_site() {
  local base=$1 path marker body
  for path in /health / /api/account /manifest.webmanifest /sw.js; do
    case "$path" in
      /health) marker='"app":"kalo"' ;;
      /manifest.webmanifest) marker="standalone" ;;
      /sw.js) marker="kalo-shell-" ;;
      /) marker='<title>Kalo' ;;
      /api/account) marker='{}' ;;
    esac
    body=$(curl -fsS --max-time 8 -H "Host: $domain" -H 'Cache-Control: no-cache' \
      "$base$path?kalo_check=$$") || return 1
    if [[ $path == /health && $body == *'"persistence":"local-json"'* ]]; then
      echo "$base vẫn đang phục vụ Tu Tiên." >&2
      return 1
    fi
    if [[ $body != *"$marker"* || ( $path == /api/account && $body != "$marker" ) ]]; then
      echo "$base$path chưa trả về nội dung Kalo." >&2
      return 1
    fi
  done
}
wait_site() {
  local attempt
  for ((attempt=1; attempt<=3; attempt++)); do
    if check_site "$1"; then return 0; fi
    sleep 1
  done
  return 1
}

[[ $# -le 1 ]] || fail "Dùng sudo bash deploy.sh [--check|--diagnose]"
case "${1:-deploy}" in
  --diagnose)
    if command -v docker >/dev/null; then
      for name in "$project" "$game_project"; do
        docker ps -a --filter "label=com.docker.compose.project=$name" \
          --format '{{.Names}}  {{.Status}}  {{.Ports}}' || true
      done
    fi
    local_ok=false
    public_ok=false
    if check_site "$local_url"; then local_ok=true; echo "Kalo OK tại $local_url"; fi
    if check_site "$public"; then public_ok=true; echo "Kalo OK tại $public"; fi
    if ! $local_ok; then
      if curl -fsS --max-time 3 -H "Host: $domain" http://127.0.0.1:3190/api/account 2>/dev/null | grep -Fxq '{}'; then
        echo "API ở cổng cũ 3190 đang phản hồi. Nginx cần Kalo ở cổng $port." >&2
      fi
      fail "Kiểm tra bản deploy.sh và các dòng cuối của lần triển khai trên VPS."
    fi
    $public_ok || fail "Kalo đã chạy nội bộ. Kiểm tra Nginx, DNS, HTTPS và cache của $domain."
    echo "Kalo đang hoạt động tại $public"; exit 0 ;;
  deploy|--check) ;;
  *) fail "Dùng sudo bash deploy.sh [--check|--diagnose]" ;;
esac

# The upload can be overlaid on ~/tutien and might omit dotfiles.
build_files=(
  Dockerfile package.json package-lock.json client/app client/lib client/public
  client/tsconfig.json client/next.config.mjs server/account.ts server/zalo.ts server/schema.sql
  scripts/run.mjs scripts/build-pwa.mjs scripts/service-worker.js data/catalog.json data/ingredients.json
)
for f in "${build_files[@]}" compose.yaml server/init-db.sql client/app/page.tsx \
  client/app/health/route.ts client/app/api/account/route.ts client/public/kalo.glb client/lib/lines.json; do
  [[ -s $f ]] || fail "Thiếu $f trong source Kalo."
done
build_context() {
  tar --format=ustar --exclude='.env*' --exclude='.DS_Store' --exclude=.git \
    --exclude=client/public/sw.js --exclude=node_modules --exclude=.next -czf - "${build_files[@]}"
}
command -v tar >/dev/null || fail "VPS cần có tar."
command -v docker >/dev/null || fail "VPS cần cài Docker Engine."
help=$(docker compose up --help 2>/dev/null) || fail "Cần cài Docker Compose v2."
[[ $help == *--wait-timeout* ]] || fail "Docker Compose cần hỗ trợ --wait-timeout."
KALO_POSTGRES_PASSWORD=check KALO_DB_PASSWORD=check docker compose --env-file /dev/null \
  -p "$project" -f compose.yaml config --quiet
if [[ ${1:-} == --check ]]; then
  build_context >/dev/null
  echo "Nguồn và Compose hợp lệ. $public → $local_url. Chưa thay đổi dịch vụ."
  exit 0
fi

[[ $EUID == 0 ]] || fail "Chạy sudo bash deploy.sh trên VPS."
for cmd in curl flock install od; do command -v "$cmd" >/dev/null || fail "Thiếu $cmd"; done
# Serialize with the old tutien deploy script as well as with ourselves.
exec 9>/run/cuukhe-deploy.lock
flock -n 9 || fail "Một lần triển khai khác đang chạy."
docker info >/dev/null || fail "Không kết nối được Docker."

owner_of_port() {
  docker ps --no-trunc --format '{{.ID}} {{.Ports}}' |
    awk -v port="$port" '$0 ~ (":" port "->") {print $1}'
}
owner=$(owner_of_port)
old_game=""
if [[ -n $owner ]]; then
  [[ $owner != *$'\n'* ]] || fail "Nhiều container đang dùng cổng $port."
  labels=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}/{{index .Config.Labels "com.docker.compose.service"}}' "$owner")
  case "$labels" in
    "$game_project/game")
      [[ -f $game_runtime/compose.yaml && $(game ps -q game) == "$owner" &&
         $(docker port "$owner" 5080/tcp) == "127.0.0.1:$port" ]] ||
        fail "Không xác minh được container Tu Tiên từ $game_runtime."
      old_game=$owner ;;
    "$project/app") ;;
    *) fail "Cổng $port đang do dịch vụ khác sử dụng. Không dừng dịch vụ đó." ;;
  esac
fi

# Keep credentials and the SQL bind mount outside the replaceable source tree.
install -d -m 0700 "$runtime" "$runtime/server"
if [[ ! -f $config ]]; then
  if [[ -f .env.deploy ]]; then
    install -m 0600 .env.deploy "$config"
  else
    volumes=$(docker volume ls --format '{{.Name}}')
    if grep -Fxq "${project}_pgdata" <<< "$volumes"; then
      fail "Đã có dữ liệu Kalo. Khôi phục .env.deploy cũ tại $config để dùng đúng mật khẩu."
    fi
    random_password() { od -An -N32 -tx1 /dev/urandom | tr -d ' \n'; }
    admin_password=$(random_password)
    app_password=$(random_password)
    (umask 077; printf 'KALO_POSTGRES_PASSWORD=%s\nKALO_DB_PASSWORD=%s\nKALO_ADMIN_ID=\n' \
      "$admin_password" "$app_password" > "$config")
    echo "Đã tạo $config. Hãy sao lưu riêng tệp này."
  fi
fi
echo "Đang build Kalo cho $public → $local_url. Dịch vụ hiện tại vẫn chạy."
build_context | docker build -t "$project-app:next" -

# Validate the candidate first. Keep the last successful Compose file in place
# while the probe runs, including when its startup fails.
compose_file=$runtime/compose.next.yaml
install -m 0600 compose.yaml "$compose_file"
install -m 0644 server/init-db.sql "$runtime/server/init-db.sql"
stack config --quiet
old_app=$(stack ps -q app)
if [[ -n $owner && -z $old_game && $old_app != "$owner" ]]; then
  fail "Không xác minh được ứng dụng Kalo đang giữ cổng $port."
fi

probe=""
switching=false
saved_compose=false
finish() {
  local code=$?
  trap - EXIT HUP INT TERM
  set +e
  if [[ -n $probe ]]; then docker stop "$probe" >/dev/null; fi
  if $switching; then
    echo "Chuyển dịch vụ thất bại. Đang khôi phục bản trước..." >&2
    stack stop app
    if $saved_compose; then
      install -m 0600 "$runtime/compose.previous.yaml" "$runtime/compose.yaml" ||
        echo "Không khôi phục được $runtime/compose.yaml." >&2
    fi
    if [[ -n $old_game ]]; then
      docker start "$old_game" >/dev/null || echo "Cần khởi động lại game tại $game_runtime." >&2
    fi
    if [[ -n $old_app ]]; then
      export KALO_BIND=${old_address%:*} KALO_PORT=${old_address##*:}
      docker tag "$project-app:previous" "$KALO_IMAGE" &&
        stack up -d --no-deps --no-build --pull never --force-recreate --wait --wait-timeout 90 app ||
        echo "Cần kiểm tra bản Kalo trước tại $runtime." >&2
    fi
  fi
  exit "$code"
}
trap finish EXIT
trap 'exit 130' HUP INT TERM

stack up -d --wait --wait-timeout 120 db
# A one-off app checks Next.js and the Kalo database on a spare loopback port.
probe=$(KALO_IMAGE="$project-app:next" stack run --rm -d --no-deps -p 127.0.0.1::3000 app)
address=$(docker port "$probe" 3000/tcp)
[[ $address == 127.0.0.1:* ]] || fail "Không xác định được cổng chạy thử."
for ((n=0; n<40; n++)); do
  if check_site "http://$address" 2>/dev/null; then break; fi
  sleep 1
done
if (( n == 40 )); then
  check_site "http://$address" || true
  docker logs --tail 25 "$probe" >&2 || true
  fail "Bản thử không sẵn sàng. Chưa chuyển cổng $port."
fi
docker stop "$probe" >/dev/null
probe=""

current_owner=$(owner_of_port)
[[ $current_owner == "$owner" && $(stack ps -q app) == "$old_app" ]] ||
  fail "Dịch vụ trên cổng $port hoặc ứng dụng Kalo vừa thay đổi."
if [[ -n $old_app ]]; then
  old_address=$(docker port "$old_app" 3000/tcp | sed -n '1p')
  [[ $old_address == *:* ]] || fail "Không tìm thấy cổng Kalo cũ."
  docker tag "$(docker inspect -f '{{.Image}}' "$old_app")" "$project-app:previous"
fi

if [[ -f $runtime/compose.yaml ]]; then
  install -m 0600 "$runtime/compose.yaml" "$runtime/compose.previous.yaml"
  saved_compose=true
fi
mv -f "$compose_file" "$runtime/compose.yaml"
compose_file=$runtime/compose.yaml
echo "Bản thử đạt. Chuyển $local_url sang Kalo..."
switching=true
if [[ -n $old_game ]]; then docker stop "$old_game" >/dev/null; fi
docker tag "$project-app:next" "$KALO_IMAGE"
stack up -d --no-deps --no-build --pull never --force-recreate --wait --wait-timeout 120 app
wait_site "$local_url" || fail "Kalo chưa sẵn sàng trên $local_url."
wait_site "$public" || fail "Không xác nhận được Kalo qua $public. Kiểm tra Nginx, DNS, HTTPS và Cloudflare."
switching=false
echo "Kalo đã sẵn sàng tại $public"
