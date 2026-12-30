const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function load(file, mocks={}) {
 const source=ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 const exports={};vm.runInNewContext(source,{exports,URL,Response,Buffer,process,require:id=>{if(id in mocks)return mocks[id];throw Error(id);}});return exports;
}
const collections=load('lib/seo/share-collections.ts');
const pages=require('../lib/seo/share-pages.json');
const share=load('lib/seo/share.ts',{'./share-pages.json':pages,'./share-collections':collections});
const {pageShareMetadata,productShareImage,shareSummary}=share;
const generic='https://www.sureimports.com/images/sure-imports-social-card.png';
test('completes both social formats without changing canonical, robots, title or other SEO',()=>{
 const input={title:{absolute:'Contact Us'},description:'Contact our team.',alternates:{canonical:'https://www.sureimports.com/contact-us'},robots:{index:false,follow:true},keywords:['support'],other:{custom:'preserved'}};
 const result=pageShareMetadata('/contact-us',input);
 for(const key of Object.keys(input))assert.equal(result[key],input[key]);
 assert.equal(result.openGraph.title,'Contact Us');assert.equal(result.twitter.description,input.description);
 assert.equal(result.openGraph.images[0].url,'https://www.sureimports.com/images/social/contact-us-v1.png');
 assert.equal(result.twitter.images,result.openGraph.images);
});
test('page-specific images, video/article fields and separately authored Twitter copy survive',()=>{
 const image=[{url:'https://example.com/feature.jpg',alt:'Article'}];
 const input={title:'Article',description:'Description',openGraph:{type:'article',images:image,publishedTime:'2026-12-01',description:'Social description'},twitter:{title:'Twitter title',description:'Twitter description',images:['https://example.com/twitter.jpg']}};
 const result=pageShareMetadata('/blog/example',input);
 assert.equal(result.openGraph.images,image);assert.equal(result.openGraph.type,'article');assert.equal(result.openGraph.publishedTime,'2026-12-01');assert.equal(result.twitter.title,'Twitter title');assert.equal(result.twitter.images,input.twitter.images);
});
test('generic inherited images are replaced by unique page artwork',()=>{
 const urls=new Set();
 for(const route of ['/contact-us','/shipping-rate','/privacy-policy','/tools/landed-cost-estimator','/blog']){
  const result=pageShareMetadata(route,{title:route,description:'Specific description',openGraph:{images:[generic]},twitter:{images:[generic]}});
  const image=result.openGraph.images[0];assert.notEqual(image.url,generic);assert.equal(image.width,1200);assert.equal(image.height,630);urls.add(image.url);
 }
 assert.equal(urls.size,5);
});
test('each shop collection has its own controlled live catalogue share image',()=>{
 const urls=new Set();
 for(const [key,collection] of Object.entries(collections.shareCollections)){
  const result=pageShareMetadata(collection.path,{title:collection.title,description:'Collection description'});
  assert.match(result.openGraph.images[0].url,new RegExp('/share/shop/'+key+'\\?v=1$'));urls.add(result.openGraph.images[0].url);
 }
 assert.equal(urls.size,Object.keys(collections.shareCollections).length);
 assert.equal(collections.collectionShareImage('/shop?email=private'),null);
});
test('product framing keeps the entire image and handles absolute, relative and unsafe sources',()=>{
 const image=productShareImage('https://res.cloudinary.com/example/image/upload/v1/phone.png','Phone')[0];
 assert.match(image.url,/c_pad,w_1200,h_630/);assert.match(image.url,/f_jpg,q_85/);assert.equal(image.alt,'Phone');
 assert.equal(productShareImage('/images/phone.png','Phone')[0].url,'https://www.sureimports.com/images/phone.png');
 for(const value of [null,'','data:image/png;base64,xxx','javascript:alert(1)'])assert.equal(productShareImage(value,'Phone').length,0);
});
test('share descriptions use actual plain text and end at a word boundary',()=>{
 assert.equal(shareSummary('<p>Pixel &amp; <strong>camera</strong>.</p><script>hidden()</script>'),'Pixel & camera.');
 const result=shareSummary('A capable camera phone with useful features for daily photographs and work.',45);
 assert.ok(result.length<=45);assert.equal(result,'A capable camera phone with useful features…');
});
test('admin-managed social overrides work even on pages that previously lacked social metadata',()=>{
 const {applyCommerceSeo}=load('lib/commerce-content/metadata.ts',{'@/lib/seo/share':share,'./server':{}});
 const result=applyCommerceSeo({title:'Default',description:'Default description',alternates:{canonical:'https://www.sureimports.com/shop/phone-prices'}},{title:'Admin title',description:'Admin description',socialTitle:'Social title',socialDescription:'Social description'});
 assert.equal(result.title,'Admin title');assert.equal(result.openGraph.title,'Social title');assert.equal(result.twitter.description,'Social description');assert.match(result.openGraph.images[0].url,/share\/shop\/prices/);
});
test('every registered static artwork exists, is 1200×630 and has unique bytes',()=>{
 const hashes=new Set(),crypto=require('node:crypto');
 for(const route of Object.keys(pages)) {
  if(collections.collectionShareImage(route))continue;
  const image=share.pageShareImage(route)[0];const bytes=fs.readFileSync(path.join(__dirname,'../public',new URL(image.url).pathname));
  assert.equal(bytes.readUInt32BE(16),1200,route);assert.equal(bytes.readUInt32BE(20),630,route);hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
 }
 assert.equal(hashes.size,Object.keys(pages).filter(route=>!collections.collectionShareImage(route)).length);
});

test('collection image endpoint rejects unknown and inherited object keys without a database read',async()=>{
 const queries=[];
 const route=load('app/share/shop/[collection]/route.tsx',{
  'react/jsx-runtime':require('react/jsx-runtime'),'next/og':{}, 'node:fs/promises':{},'node:path':require('node:path'),sharp:{},
  '@/lib/prisma':{prisma:{store:{findMany:async args=>{queries.push(args);return []}}}},
  '@/lib/shop/product-availability':{availableShopProductWhere:{productVisibility:true,productPrice:{gt:0},productStatus:'available'}},
  '@/lib/shop/wholesale/models':{wholesaleModels:{}},'@/lib/commerce-content/policy':{},
  '@/lib/cloudinary/url':{},'@/lib/seo/share-collections':collections,
 });
 for(const key of ['unknown','__proto__','constructor','/dashboard/orders'])assert.equal((await route.GET(new Request('https://www.sureimports.com/share/shop/'+key),{params:Promise.resolve({collection:key})})).status,404);
 assert.equal(queries.length,0);
 const unavailable=await route.GET(new Request('https://www.sureimports.com/share/shop/phones'),{params:Promise.resolve({collection:'phones'})});
 assert.equal(unavailable.status,503);assert.equal(unavailable.headers.get('Cache-Control'),'no-store');
 assert.equal(queries.length,1);assert.equal(queries[0].where.productVisibility,true);assert.equal(queries[0].where.productStatus,'available');assert.equal(queries[0].where.productCategory,'phone');
 assert.deepEqual(Object.keys(queries[0].select).sort(),['productImage','productName']);assert.equal(queries[0].take,6);
});
