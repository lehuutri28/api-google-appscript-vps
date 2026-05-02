#!/bin/bash
# Wrapper start script — source .env trước khi exec node
# Lý do: pm2 fork/cluster mode KHÔNG inject env từ ConfigModule.envFilePath
# (Memory rule lỗi #8 từ deploy 1/5/2026)
#
# pm2 ecosystem.config.js trỏ đến file này:
#   { name: 'phache-api', script: '/opt/phache-pos/backend/start.sh' }
#
# CẤM rsync xoá file này — đã commit vào git để rsync giữ nguyên
cd /opt/phache-pos/backend
set -a
source .env
set +a
exec node dist/main.js
