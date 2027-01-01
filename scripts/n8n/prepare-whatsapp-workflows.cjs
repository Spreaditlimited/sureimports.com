// Private operational exports contain the existing connection credentials.
// Never commit the generated JSON; only this credential-free generator.
const fs = require('node:fs');
const { parseEnv } = require('node:util');
const { randomUUID } = require('node:crypto');
const { whatsappDigits } = require('./phone-policy.cjs');
const source = process.argv[2];
if (!source) throw Error('Provide the downloaded n8n workflow export.');
const env = {
  ...parseEnv(fs.readFileSync('.env.local', 'utf8')),
  ...process.env,
};
if (!env.N8N_WHATSAPP_WEBHOOK_TOKEN)
  throw Error('Existing webhook authentication is required.');
const original = JSON.parse(fs.readFileSync(source, 'utf8'));
const directory = '.local/n8n-training';
fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
const save = (name, data) =>
  fs.writeFileSync(directory + '/' + name, JSON.stringify(data, null, 2), {
    mode: 0o600,
  });
save('shop-original-private.json', original);
const normalizer = `${whatsappDigits.toString()}
return $input.all().map((item, index) => {
  const body = item.json.body || item.json;
  if (item.json.headers?.authorization !== ${JSON.stringify('Bearer ' + env.N8N_WHATSAPP_WEBHOOK_TOKEN)}) throw new Error('UNAUTHORIZED_WEBHOOK');
  const phone = whatsappDigits(body.whatsappNumber || body.phone);
  if (!phone) throw new Error('INVALID_WHATSAPP_RECIPIENT');
  return {json: {...body, phone_e164: phone}, pairedItem: {item:index}};
});`;
const shop = structuredClone(original);
shop.nodes.find((n) => n.name === 'Normalize Phone').parameters.jsCode =
  normalizer;
save('shop-fixed-private.json', shop);
const training = structuredClone(shop);
delete training.id;
delete training.versionId;
delete training.meta;
training.name = 'Sure Imports Training WhatsApp Reminders';
training.active = false;
const webhook = training.nodes.find((n) => n.name === 'Webhook');
const prior = fs.existsSync(directory + '/training-private.json')
  ? JSON.parse(
      fs.readFileSync(directory + '/training-private.json', 'utf8'),
    ).nodes.find((n) => n.name === 'Webhook')
  : null;
webhook.parameters.path =
  prior?.parameters.path || 'training-reminders-' + randomUUID();
webhook.webhookId = prior?.webhookId || randomUUID();
const normalize = training.nodes.find((n) => n.name === 'Normalize Phone');
normalize.parameters.jsCode = normalizer.replace(
  'return {json: {...body, phone_e164: phone}, pairedItem: {item:index}};',
  `
  if (body.channel !== 'training' || !['DAY_BEFORE','ONE_HOUR','FIFTEEN_MINUTES'].includes(body.kind)) throw new Error('INVALID_TRAINING_REMINDER');
  if (!/^[a-f0-9-]{36}$/i.test(body.eventId || '')) throw new Error('INVALID_NOTICE_ID');
  const start = new Date(body.startsAt);
  if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) throw new Error('TRAINING_SESSION_EXPIRED');
  const joining = String(body.joiningUrl || '');
  const prefix = 'https://www.sureimports.com/register/booking?token=';
  const parts = joining.slice(prefix.length).split('&wa=');
  if (!joining.startsWith(prefix) || parts.length > 2 || !/^[A-Za-z0-9._%~-]{20,300}$/.test(parts[0]) || (parts[1] && parts[1] !== body.eventId)) throw new Error('INVALID_JOINING_LINK');
  const timing = {DAY_BEFORE:'tomorrow',ONE_HOUR:'in one hour',FIFTEEN_MINUTES:'in 15 minutes'}[body.kind];
  const date = new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(start);
  return {json:{eventId:body.eventId,phone_e164:phone,templateBody:{messaging_product:'whatsapp',to:phone,type:'template',template:{name:'sureimports_training_reminder',language:{code:'en_GB'},components:[{type:'body',parameters:[body.contactPersonFullName || 'there',date,timing,body.joiningUrl].map(text=>({type:'text',text:String(text)}))}]}}},pairedItem:{item:index}};
`,
);
const condition = training.nodes.find((n) => n.name === 'If');
condition.parameters.conditions.conditions = [
  {
    id: randomUUID(),
    leftValue: '={{ $json.body.channel }}',
    rightValue: 'training',
    operator: { type: 'string', operation: 'equals' },
  },
];
const http = training.nodes.find((n) => n.name === 'HTTP Request');
http.parameters.jsonBody = '={{ JSON.stringify($json.templateBody) }}';
http.retryOnFail = false;
const accepted = training.nodes.find((n) => n.name === 'Edit Fields');
accepted.parameters = {
  mode: 'raw',
  jsonOutput:
    '={"accepted":true,"providerId":"{{ $json.messages[0].id }}","eventId":"{{ $(\'Normalize Phone\').item.json.eventId }}"}',
  options: {},
};
const rejected = training.nodes.find((n) => n.name === 'Edit Fields1');
rejected.parameters = {
  mode: 'raw',
  jsonOutput: '{"accepted":false,"code":"INVALID_TRAINING_REQUEST"}',
  options: {},
};
save('training-private.json', training);
console.log(
  JSON.stringify({
    shopPrepared: true,
    trainingPrepared: true,
    trainingActive: false,
    trainingPath: webhook.parameters.path,
  }),
);
