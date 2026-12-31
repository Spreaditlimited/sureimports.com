const fs = require('node:fs'), path = require('node:path'), ts = require('typescript');
function load(file, deps = {}) { const m={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(id=>id in deps?deps[id]:require(id),m,m.exports);return m.exports; }
const policy=load('lib/training/policy.ts');
const {trainingPromotionEmail}=load('lib/training/promotion-email.ts',{'./policy':policy});
const date=policy.nextSaturday();const mail=trainingPromotionEmail({startsAt:date,unsubscribeUrl:'{{ unsubscribe }}'});
const dir='docs/marketing';fs.mkdirSync(dir,{recursive:true});
for(const [extension,content] of [['html',mail.html],['txt',mail.text]])fs.writeFileSync(path.join(dir,'training-invitation-preview.'+extension),content);
console.log(JSON.stringify({subject:mail.subject,preheader:mail.preheader,session:date.toISOString(),preview:'http://localhost:3034/training-email-preview',sent:0}));
