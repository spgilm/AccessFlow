/** Stable route and emoji-to-art mappings. Unknown values preserve the configured fallback. */
const routes=Object.freeze({schedule:"calendar",board:"talk",help:"help",relax:"calm",games:"play",profile:"me",choose:"add",make:"edit"});
const emojis=Object.freeze({"📅":"calendar","💬":"talk","🙋":"help","🌿":"calm","🎮":"play","🎲":"play","👤":"me","➕":"add","✏️":"edit","📚":"book","📖":"book","📘":"book","🧺":"laundry","💧":"water","🚰":"water","🥤":"water","🚽":"bathroom","🧘":"calm","🎵":"music","🎶":"music","✅":"yes","❌":"no","🍎":"food","🍽️":"food","🎧":"headphones","🔇":"quiet","🤫":"quiet","🏁":"done","⭐":"star","🎯":"goal","🏠":"home","🔊":"say","⏸️":"pause","🎒":"backpack","🪥":"toothbrush","🧼":"soap","👕":"shirt","👖":"pants","👟":"shoe","🧦":"sock","🥣":"bowl","🧽":"sponge","📁":"folder","🚪":"door","🌳":"tree","🚌":"bus","🛒":"shopping","🧴":"bottle","🧻":"towel","🍱":"lunchbox"});
export function memberRouteArt(id){return Object.hasOwn(routes,id)?routes[id]:null;}
export function memberVisualArt(visual){
 const emoji=typeof visual==="string"?visual:visual?.type==="emoji"?visual.value:null;
 return emoji&&Object.hasOwn(emojis,emoji)?emojis[emoji]:null;
}
