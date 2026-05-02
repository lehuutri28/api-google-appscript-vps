/**
 * PM2 ecosystem config — POS FNB v4
 * App name: phache-api, port 3110, cluster mode 2 worker
 *
 * Chạy: pm2 start ecosystem.config.js
 * Reload: pm2 reload phache-api
 * Monitor: pm2 monit
 */
module.exports = {
  apps: [
    {
      name: 'phache-api',
      script: 'dist/main.js',
      instances: 2,
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3110,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3110,
      },
      // Log rotation
      out_file: '/var/log/phache-api/out.log',
      error_file: '/var/log/phache-api/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },
  ],
};
