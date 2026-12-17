module.exports = {
  apps: [
    {
      name: "shukran-separa-web",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000 -H 127.0.0.1",
      cwd: "/var/www/shukran-separa",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      error_file: "/var/log/pm2/shukran-separa-error.log",
      out_file: "/var/log/pm2/shukran-separa-out.log",
      time: true,
    },
  ],
};
