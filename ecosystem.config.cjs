/** pm2 config: pm2 start ecosystem.config.cjs */
module.exports = {
  apps: [
    {
      name: 'larders',
      script: 'server/index.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
  ],
}
