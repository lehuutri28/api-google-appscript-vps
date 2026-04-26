# Monitoring Access — SSH Tunnel (Option A)

> Monitoring stack chạy trên VPS 157.10.199.124, bind 127.0.0.1 (không public). Truy cập qua SSH tunnel.

## Ports

| Service | Remote port | Local port (gợi ý) |
|---|---|---|
| Grafana | 3001 | 3001 |
| Uptime Kuma | 3002 | 3002 |
| Prometheus | 9090 | 9090 |
| Loki | 3100 | 3100 |

## Mở tunnel (1 lệnh, all-in-one)

```bash
ssh -N -L 3001:127.0.0.1:3001 \
       -L 3002:127.0.0.1:3002 \
       -L 9090:127.0.0.1:9090 \
       -L 3100:127.0.0.1:3100 \
       root@157.10.199.124
```

Hoặc dùng flag `-f` để chạy nền:

```bash
ssh -fN -L 3001:127.0.0.1:3001 -L 3002:127.0.0.1:3002 -L 9090:127.0.0.1:9090 -L 3100:127.0.0.1:3100 root@157.10.199.124
```

## Truy cập

- Grafana: http://localhost:3001 (user: `admin`, pass: xem `/opt/monitoring/.env` trên VPS)
- Uptime Kuma: http://localhost:3002 (lần đầu setup admin trong web)
- Prometheus: http://localhost:9090
- Loki: http://localhost:3100 (API only, không có UI)

## Kill tunnel

```bash
# Tìm PID
ps aux | grep "ssh -fN"

# Kill theo PID
kill <PID>

# Hoặc kill all ssh tunnel theo pattern
pkill -f "ssh -fN -L 3001"
```

## Troubleshooting

- **Port đã dùng**: đổi local port, ví dụ `-L 13001:127.0.0.1:3001` rồi truy cập `localhost:13001`
- **Connection refused**: check `docker ps` trên VPS xem container up chưa
- **Grafana login fail**: đọc lại `/opt/monitoring/.env` trên VPS (`cat /opt/monitoring/.env`)

## Security note

- KHÔNG share password Grafana qua chat/email thường
- KHÔNG bind port monitoring ra 0.0.0.0 (sẽ expose public)
- Nếu cần nhiều user access — tạo thêm Grafana user riêng, không share tài khoản admin
