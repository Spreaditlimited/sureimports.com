import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCatalogs } from '../lib/intelligence/filterCatalogs.mjs';
const catalogs = [{slug:'electric-bikes',title:'Electric Bikes',description:'City transport'}, {slug:'desks',title:'Height-adjustable desks',description:'Office furniture'}, {slug:'wigs',title:'Futura Wigs',description:'Lace frontal styles'}];
const content = {desks:{intro:'Work comfortably',inside:['Dual-motor standing desks']}, unpublished:{inside:['Secret product']}};
test('search matches product details, multiple terms and punctuation',()=>{
 assert.deepEqual(filterCatalogs(catalogs,'  ELECTRIC bikes ').map(c=>c.slug),['electric-bikes']);
 assert.deepEqual(filterCatalogs(catalogs,'dual motor',content).map(c=>c.slug),['desks']);
 assert.deepEqual(filterCatalogs(catalogs,'height adjustable').map(c=>c.slug),['desks']);
 assert.deepEqual(filterCatalogs(catalogs,'furniture',content).map(c=>c.slug),['desks']);
});
test('clearing restores all, no matches returns empty, editorial-only records cannot appear',()=>{
 assert.deepEqual(filterCatalogs(catalogs,'   '),catalogs);
 assert.deepEqual(filterCatalogs(catalogs,'unknown',content),[]);
 assert.deepEqual(filterCatalogs(catalogs,'secret',content),[]);
 assert.deepEqual(filterCatalogs([], 'bikes',content),[]);
});
