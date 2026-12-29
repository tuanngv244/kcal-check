#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

fail() {
  printf 'Lỗi: %s\n' "$*" >&2
  exit 1
}

command -v docker >/dev/null || fail "VPS cần cài Docker Engine."
docker info >/dev/null || fail "Không kết nối được Docker. Kiểm tra dịch vụ Docker và quyền truy cập."
help=$(docker compose up --help 2>/dev/null) || fail "Cần cài Docker Compose v2 (docker compose)."
[[ "$help" == *--wait-timeout* ]] || fail "Hãy cập nhật Docker Compose để hỗ trợ --wait-timeout."

config=.env.deploy
if [[ ! -e "$config" ]]; then
  volumes=$(docker volume ls --format '{{.Name}}')
  if grep -Fxq kalo_pgdata <<< "$volumes"; then
    fail "Đã có dữ liệu kalo_pgdata. Hãy khôi phục .env.deploy từ bản sao lưu để dùng đúng mật khẩu."
  fi

  random_password() {
    od -An -N32 -tx1 /dev/urandom | tr -d ' \n'
  }
  admin_password=$(random_password)
  app_password=$(random_password)
  (
    umask 077
    set -o noclobber
    cat > "$config" <<ENV
KALO_POSTGRES_PASSWORD=$admin_password
KALO_DB_PASSWORD=$app_password
KALO_BIND=0.0.0.0
KALO_PORT=3190
KALO_ADMIN_ID=
ENV
  )
  echo "Đã tạo .env.deploy. Hãy sao lưu riêng tệp này cùng với dữ liệu PostgreSQL."
fi

# Always use the credentials associated with this deployment.
unset KALO_DB_PASSWORD KALO_POSTGRES_PASSWORD
compose=(docker compose -p kalo --env-file "$config" -f compose.yaml)
"${compose[@]}" config --quiet
echo "Đang build giao diện, API và khởi động Kalo..."
if ! "${compose[@]}" up -d --build --wait --wait-timeout 180; then
  "${compose[@]}" ps -a >&2 || true
  fail "Triển khai chưa hoàn tất. Xem log bằng sudo docker compose --env-file .env.deploy logs --tail=80"
fi
address=$("${compose[@]}" port app 3000)
echo "Kalo đã sẵn sàng tại http://${address/0.0.0.0/<IP-VPS>}"
