import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeCatalogs} from '../lib/intelligence/catalogPolicy.mjs';
const legacy=[{slug:'existing',title:'Existing'},{slug:'other',title:'Other'}];
const row={slug:'existing',title:'Revised',description:'Products',pageCount:4,fileBytes:1048576,priceCurrencies:'USD / RMB',status:'PUBLISHED',qaApproved:true,companyName:'PRIVATE',contactsJson:'SECRET',sourceAsset:'private-file',notes:'private-notes'};
test('draft or archived overrides never resurrect the old public edition',()=>{for(const status of ['DRAFT','ARCHIVED'])assert.deepEqual(mergeCatalogs(legacy,[{...row,status}]),[legacy[1]])});
test('unreviewed published rows stay hidden',()=>assert.deepEqual(mergeCatalogs(legacy,[{...row,qaApproved:false}]),[legacy[1]]));
test('public projection excludes supplier data and asset identifiers',()=>{const rows=mergeCatalogs(legacy,[row]);assert.equal(rows[1].title,'Revised');for(const key of ['companyName','contactsJson','sourceAsset','notes'])assert.equal(Object.hasOwn(rows[1],key),false);assert.equal(rows[1].coverImageUrl,'/api/intelligence/free-catalogs/existing/cover')});
test('legacy records remain available before import',()=>assert.deepEqual(mergeCatalogs(legacy,[]),legacy));
