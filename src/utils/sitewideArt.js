/** Shared visual IDs for games, practice, check-ins and staff routes. */
const games=Object.freeze({rps:"boundaries",wheel:"wheel",word:"letters",ttt:"gridgame",snake:"snake",dino:"dino",memory:"memory",float:"bird"});
const practice=Object.freeze({money:"money",shopping:"shopping",travel:"bus",work:"work",boundaries:"boundaries",home:"home",communication:"talk",social:"friends",laundry:"laundry",appointments:"calendar",leisure:"mosaic",safety:"help"});
const checkin=Object.freeze({Low:"batteryLow",Okay:"batteryMid",High:"batteryFull",Help:"help",Break:"calm",Drink:"water",Bathroom:"bathroom",Quiet:"quiet"});
const staff=Object.freeze({dashboard:"home",assignments:"work",schedule:"calendar",bedchecks:"clock",care:"help",forms:"edit",notes:"book",reports:"goal",students:"friends",choices:"talk",setup:"add",save:"memory",training:"book",faq:"help"});
function lookup(table,key){return Object.hasOwn(table,key)?table[key]:null;}
export const memberGameArt=id=>lookup(games,id);
export const memberPracticeArt=id=>lookup(practice,id);
export const memberCheckInArt=id=>lookup(checkin,id);
export const staffRouteArt=id=>lookup(staff,id);
