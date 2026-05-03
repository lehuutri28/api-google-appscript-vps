// ============================================================
// PM2 Ecosystem Config — Phache POS API
// Deploy path: /opt/phache-pos/backend/
//
// Khởi động: pm2 start /opt/phache-pos/deploy/pm2/ecosystem.config.js
// Reload:     pm2 reload phache-api --update-env
// Logs:       pm2 logs phache-api
// Monitor:    pm2 monit
// ============================================================

module.exports = {
  apps: [
    {
      // ---- Tên app ----
      name: 'phache-api',

      // ---- Entry point (sau khi build) ----
      script: '/opt/phache-pos/backend/dist/main.js',

      // ---- Cluster mode: 2 instance để HA ----
      instances: 2,
      exec_mode: 'cluster',

      // ---- Môi trường production ----
      env: {
        NODE_ENV: 'production',
        PORT: 3110,
      },

      // ---- Env override nếu cần dev trên VPS ----
      env_production: {
        NODE_ENV: 'production',
        PORT: 3110,
      },

      // ---- Tự load .env từ thư mục backend ----
      // (NestJS ConfigModule sẽ đọc .env)
      cwd: '/opt/phache-pos/backend',

      // ---- Auto restart khi crash ----
      autorestart: true,
      watch: false,           // KHÔNG watch file — tránh restart vô cớ
      max_memory_restart: '512M',
      restart_delay: 3000,    // 3 giây trước khi restart
      max_restarts: 10,       // Tối đa 10 lần restart trong 1 giờ
      min_uptime: '10s',      // Phải chạy tối thiểu 10 giây mới tính là thành công

      // ---- Logging riêng vào /var/log/phache-api/ ----
      out_file: '/var/log/phache-api/app.out.log',
      error_file: '/var/log/phache-api/app.err.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,       // Gộp log 2 instance vào 1 file

      // ---- Rotate log (cần pm2-logrotate module) ----
      // Cài: pm2 install pm2-logrotate
      // Config tự động sau khi cài

      // ---- Graceful shutdown ----
      kill_timeout: 5000,     // 5 giây để xử lý request đang chạy trước khi kill
      wait_ready: true,       // Đợi process gửi ready signal (NestJS gửi qua process.send('ready'))
      listen_timeout: 10000,  // 10 giây timeout khi chờ app ready

      // ---- Health check (pm2 tự ping) ----
      // pm2 sẽ restart nếu process không respond

      // ---- Source map support ----
      source_map_support: false, // Tắt trong production để tiết kiệm memory

      // ---- Node args ----
      node_args: '--max-old-space-size=400', // Giới hạn V8 heap < max_memory_restart
    },
  ],
};
