const test = require('node:test');
const assert = require('node:assert/strict');
const { registerListeners } = require('./bot');
const manifest = require('./manifest.json');

function simulateSlack() {
  const handlers = {};
  const logs = [];
  const register = (key, handler) => { handlers[key] = handler; };
  registerListeners({ command: register, event: register }, line => logs.push(line));
  return { handlers, logs };
}

test('/hello greets the caller privately once', async () => {
  const { handlers } = simulateSlack();
  const replies = [];
  await handlers['/hello']({ command: { user_id: 'U1' }, ack: reply => replies.push(reply) });
  assert.deepEqual(replies, [{ response_type: 'ephemeral', text: 'Bonjour <@U1> ! 👋' }]);
});

test('one JSON line per message, even for multiline text', async () => {
  const { handlers, logs } = simulateSlack();
  const event = { channel: 'C1', user: 'U2', text: 'hello\nworld', ts: '123.456' };
  await handlers.message({ event });
  assert.equal(logs.length, 1);
  assert.ok(!logs[0].includes('\n'));
  assert.deepEqual(JSON.parse(logs[0]), { ...event, type: 'message' });
});

test('edited messages log the new text', async () => {
  const { handlers, logs } = simulateSlack();
  await handlers.message({ event: { subtype: 'message_changed', message: { text: 'updated' } } });
  assert.equal(JSON.parse(logs[0]).text, 'updated');
});

test('manifest enables the command and public channel events over Socket Mode', () => {
  assert.equal(manifest.settings.socket_mode_enabled, true);
  assert.deepEqual(manifest.settings.event_subscriptions.bot_events, ['message.channels']);
  assert.equal(manifest.features.slash_commands[0].command, '/hello');
  assert.deepEqual(manifest.oauth_config.scopes.bot.sort(), ['channels:history', 'chat:write', 'commands']);
});
