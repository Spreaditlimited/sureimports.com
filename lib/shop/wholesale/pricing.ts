export type WholesalePriceInputs={supplierUsd:string;rateNgnPerUsd:string;allowanceNgn:string;markupNgn:string};
function kobo(value:string){
 if(!/^\d+(?:\.\d{1,2})?$/.test(value))throw new Error('Invalid money amount');
 const [whole,fraction='']=value.split('.');
 return BigInt(whole)*BigInt(100)+BigInt((fraction+'00').slice(0,2));
}
export function calculateWholesalePrice(input:WholesalePriceInputs){
 const cost=kobo(input.supplierUsd);const rate=kobo(input.rateNgnPerUsd);
 const each=(cost*rate+BigInt(50))/BigInt(100)+kobo(input.allowanceNgn)+kobo(input.markupNgn);
 const carton=each*BigInt(20);
 if(each<=0||carton>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('Wholesale price is outside the supported range');
 return {perPhoneNgn:Number(each)/100,cartonNgn:Number(carton)/100};
}
export function publicWholesalePrice(amounts:{perPhoneNgn:number;cartonNgn:number},reviewed:boolean){
 return reviewed?amounts:{perPhoneNgn:null,cartonNgn:null};
}
export function calculateResellerMargin(perPhoneNgn:number,cartonNgn:number,resaleNgn:number){
 return {perPhoneNgn:resaleNgn-perPhoneNgn,perCartonNgn:resaleNgn*20-cartonNgn};
}
