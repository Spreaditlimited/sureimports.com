const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const output=ts.transpileModule(fs.readFileSync('lib/marketing/optionalConsent.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const policy={};new Function('exports',output)(policy);
test('default measurement is scoped to the training page and cannot override explicit refusals',()=>{
 for(const page of ['/register','/register/']) {
 assert.equal(policy.hasOptionalCookieConsent('',page),true);
 assert.equal(policy.hasOptionalCookieConsent('consent=false',page),false);
 assert.equal(policy.hasOptionalCookieConsent('consent=true; consent=false',page),false);
 }
 for(const page of ['/','/shop','/auth/signup','/register/confirmation-preview','/dashboard/training',''])assert.equal(policy.hasOptionalCookieConsent('',page),false);
 assert.equal(policy.hasOptionalCookieConsent('consent=true','/shop'),true);
});
