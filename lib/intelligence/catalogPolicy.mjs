// Explicit public projection: never spread database rows into a public response.
export function mergeCatalogs(legacy, rows) {
 const overrides=new Set(rows.map(row=>row.slug));
 return [...legacy.filter(c=>!overrides.has(c.slug)),...rows.filter(r=>r.status==='PUBLISHED'&&Boolean(r.qaApproved)).map(r=>({slug:r.slug,title:r.title,description:r.description,coverImageUrl:r.legacyCoverUrl||`/api/intelligence/free-catalogs/${r.slug}/cover`,cloudinaryPublicId:'',filename:`Sure-Imports-${r.slug}.pdf`,pageCount:r.pageCount,fileSizeLabel:`${(r.fileBytes/1024/1024).toFixed(1)} MB`,managed:true,priceCurrencies:r.priceCurrencies}))];
}
