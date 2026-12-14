/** Presentation preferences do not change saved activity or clinical information. */
export function memberReadingPreferences(settings){
 return {textSize:settings?.memberLargeText===true?"large":"standard",density:settings?.memberSpaciousLayout===true?"spacious":"standard"};
}
