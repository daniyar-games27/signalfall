const KEY='signalfall-frontier-save-v1';
export const Save={
 load(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&v.version===1?v:{version:1,bestScore:0,completed:false,settings:{}}}catch{return{version:1,bestScore:0,completed:false,settings:{}}}},
 patch(p){const old=this.load();const next={...old,...p,version:1,settings:{...old.settings,...(p.settings||{})}};try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}return next}
};