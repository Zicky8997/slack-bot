const { existsSync } = require('node:fs');
const { join } = require('node:path');

function registerListeners(app, log = console.log) {
  app.command('/hello', async ({ command, ack }) => {
    await ack({
      response_type: 'ephemeral',
      text: `Bonjour <@${command.user_id}> ! 👋`,
    });
  });

  app.event('message', async ({ event }) => {
    const message = event.message ?? event;
    log(JSON.stringify({
      channel: event.channel,
      user: message.user ?? message.bot_id,
      ts: event.ts,
      type: event.subtype ?? 'message',
      text: message.text ?? '',
    }));
  });
}

async function start() {
  const envFile = join(__dirname, '.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const { SLACK_BOT_TOKEN: token, SLACK_APP_TOKEN: appToken } = process.env;
  if (!token?.startsWith('xoxb-') || !appToken?.startsWith('xapp-')) {
    throw new Error('Complète SLACK_BOT_TOKEN et SLACK_APP_TOKEN dans .env.');
  }
  const { App } = require('@slack/bolt');
  const app = new App({ token, appToken, socketMode: true });
  registerListeners(app);
  await app.start();
  console.log('Checkpoint Bot est connecté à Slack.');
}

if (require.main === module) {
  start().catch(error => {
    console.error('Démarrage impossible.', error.code || error.message);
    process.exitCode = 1;
  });
}

module.exports = { registerListeners };
