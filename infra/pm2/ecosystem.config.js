module.exports = {
  apps: [
    {
      name: 'kswms-backend',
      script: 'dist/main.js',
      cwd: '../../apps/backend',
      instances: 'max',
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
      env_development: {
        NODE_ENV: 'development',
      },
      error_file: '../../logs/backend/err.log',
      out_file: '../../logs/backend/out.log',
      log_file: '../../logs/backend/combined.log',
      time: true,
      max_restarts: 10,
      restart_delay: 4000,
      min_uptime: 10000,
    },
    {
      name: 'kswms-frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      cwd: '../../apps/frontend',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      error_file: '../../logs/frontend/err.log',
      out_file: '../../logs/frontend/out.log',
      log_file: '../../logs/frontend/combined.log',
      time: true,
    },
  ],
};
