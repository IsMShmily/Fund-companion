module.exports = {
    apps: [
        {
            name: "fund-companion",
            script: ".output/server/index.mjs",
            cwd: "/opt/web",
            instances: 1,
            exec_mode: "fork",
            env: {
                NODE_ENV: "production",
                PORT: 3000,
                HOST: "localhost",
            },
            error_file: "/opt/web/logs/pm2-error.log",
            out_file: "/opt/web/logs/pm2-out.log",
            log_date_format: "YYYY-MM-DD HH:mm:ss Z",
            merge_logs: true,
            autorestart: true,
            watch: false,
            max_memory_restart: "1G",
            min_uptime: "10s",
            max_restarts: 10,
            restart_delay: 4000,
            kill_timeout: 5000,
        },
    ],
};
