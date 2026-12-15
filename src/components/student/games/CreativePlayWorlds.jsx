/** Creative worlds share pure reducers; component state is discarded on exit. */
import {useReducer,useState} from "react";
import {Pic,Tile,Options,title} from "./PlayWorldControls.jsx";
import {PizzaScene,ColorScene,RoomBackdrop} from "./PlayScenes.jsx";
import {roomThemes,paintParts} from "../../../utils/playScene.js";
import {toppings,initialPizza,pizzaAction,furnishings,initialRoom,roomAction,puzzleDeck,initialPuzzle,puzzleAction,colors,initialColor,colorAction,initialTogether,togetherAction,togetherShapes} from "../../../utils/extraPlayWorlds.js";

/** Choose and remove toppings; bake is voluntary and locks the current pretend pizza until reset. */
export function Pizza({visuals,reduced}){
 const [s,d]=useReducer(pizzaAction,undefined,initialPizza);
 return <div className="af-world-game af-pizza"><div className="af-pizza-preview" role="img" aria-label={(s.baked?"Baked pizza":"Pizza base")+(s.toppings.length?" with "+s.toppings.map(title).join(", "):"")}>{visuals?<PizzaScene toppings={s.toppings} baked={s.baked}/>:<strong>Pizza {s.toppings.map(title).join(", ")}</strong>}</div><p role="status">{s.baked?"Pizza ready!":s.toppings.length?s.toppings.map(title).join(", "):"Choose toppings."}</p>{!s.baked?<><Options items={toppings} reduced={reduced} render={t=><Tile key={t} id={t} visuals={visuals} label={title(t)} pressed={s.toppings.includes(t)} onClick={()=>d({type:"toggle",id:t})}/>}/><div className="af-world-actions"><Tile id="clock" visuals={visuals} label="Bake" onClick={()=>d({type:"bake"})}/></div></>:null}<button type="button" onClick={()=>d({type:"reset"})}>New pizza</button></div>;
}

/** Place or erase furnishings in four spaces. Theme choice changes presentation only. */
export function Room({visuals,reduced}){
 const [s,d]=useReducer(roomAction,undefined,initialRoom),[item,setItem]=useState("sofa"),[theme,setTheme]=useState("blue");
 return <div className="af-world-game af-room"><Options items={[...furnishings,"erase"]} reduced={reduced} render={v=><Tile key={v} id={v==="erase"?"clear":v} label={v==="erase"?"Erase":title(v)} visuals={visuals} pressed={item===v} onClick={()=>setItem(v)}/>}/><div className={"af-room-board"+(visuals?" af-room-scene":"")} role="group" aria-label="Room spaces" data-room-theme={theme}>{visuals?<RoomBackdrop theme={theme}/>:null}{s.map((v,i)=><button key={i} type="button" data-item={v??"empty"} aria-label={"Space "+(i+1)+": "+(v?title(v):"Empty")+". Place "+item} onClick={()=>d({type:"place",index:i,item:item==="erase"?null:item})}>{v?<><Pic id={v} visuals={visuals}/><span>{title(v)}</span></>:<span>+</span>}</button>)}</div><button type="button" onClick={()=>d({type:"reset"})}>New room</button><details className="af-scene-options"><summary>Room color</summary><Options items={roomThemes} reduced={reduced} render={c=><button key={c.id} type="button" aria-pressed={theme===c.id} onClick={()=>setTheme(c.id)}>{visuals?<span className="af-scene-swatch" style={{background:c.fill}} aria-hidden="true"/>:null}{c.label}</button>}/></details></div>;
}

/** Keep mismatched cards visible until the member explicitly chooses to close them. */
export function Puzzle({visuals}){
 const [s,d]=useReducer(puzzleAction,undefined,initialPuzzle);
 return <div className="af-world-game af-pairs"><p role="status">{s.matched.length===puzzleDeck.length?"All pairs found!":s.open.length===2?"Try another pair.":"Find matching pictures."}</p><div className="af-pairs-board" role="group" aria-label="Picture cards">{puzzleDeck.map((v,i)=>{const matched=s.matched.includes(i),revealed=matched||s.open.includes(i);return <button key={i} type="button" aria-label={"Card "+(i+1)+": "+(revealed?title(v):"Hidden")+(matched?", matched":"")} data-revealed={revealed} data-matched={matched} aria-disabled={matched} onClick={()=>d({type:"flip",index:i})}>{revealed?<><Pic id={v} visuals={visuals}/><span>{title(v)}</span></>:<span>?</span>}</button>;})}</div><div className="af-world-actions"><button type="button" disabled={s.open.length!==2} onClick={()=>d({type:"close"})}>Turn cards back</button><button type="button" onClick={()=>d({type:"reset"})}>Play again</button></div></div>;
}

/** Local pass-and-play activity; no opponent, score, time pressure, or saved participation data. */
function PictureTogether({visuals,reduced}){
 const [state,dispatch]=useReducer(togetherAction,undefined,initialTogether),[shape,setShape]=useState("star");
 return <details className="af-scene-options af-picture-together"><summary>Make a picture together</summary>
 <div className="af-world-game"><p>Play with someone nearby, or take both turns yourself.</p>
 <p role="status">Turn {state.turn+1} · Choose a shape or pass.</p>
 <Options items={[...togetherShapes,"erase"]} reduced={reduced} render={v=><Tile key={v} id={v==="erase"?"clear":v} label={v==="erase"?"Erase":title(v)} visuals={visuals} pressed={shape===v} onClick={()=>setShape(v)}/>}/>
 <div className="af-mosaic-board" role="group" aria-label="Shared picture">{state.cells.map((cell,index)=><button key={index} type="button" data-shape={cell??"empty"} aria-label={"Space "+(index+1)+": "+(cell?title(cell):"Empty")} onClick={()=>dispatch({type:"place",index,shape:shape==="erase"?null:shape})}>{cell?<><Pic id={cell} visuals={visuals}/><span>{title(cell)}</span></>:<span>+</span>}</button>)}</div>
 <div className="af-world-actions"><button type="button" onClick={()=>dispatch({type:"pass"})}>Pass turn</button><button type="button" onClick={()=>{dispatch({type:"reset"});setShape("star");}}>New shared picture</button></div>
 </div></details>;
}

/** Apply a selected color to named regions using native buttons, with an optional SVG preview. */
export function Coloring({visuals,reduced}){
 const [s,d]=useReducer(colorAction,undefined,initialColor),[color,setColor]=useState("blue");
 return <div className="af-world-game af-coloring"><Options items={[...colors,"erase"]} reduced={reduced} render={v=><button type="button" key={v} data-paint={v} aria-pressed={color===v} onClick={()=>setColor(v)}>{visuals?<span className="af-paint-swatch" aria-hidden="true"/>:null}{v==="erase"?"Erase":title(v)}</button>}/>{visuals?<ColorScene cells={s}/>:null}<div className="af-color-board" role="group" aria-label="Coloring picture">{s.map((v,i)=><button type="button" key={i} data-paint={v??"empty"} aria-label={paintParts[i]+": "+(v?title(v):"Uncolored")} onClick={()=>d({type:"paint",index:i,color:color==="erase"?null:color})}>{visuals?<span aria-hidden="true">{["☁","☀","♡","⌂","✿","♧"][i]}</span>:null}<span>{paintParts[i]}{v?" · "+title(v):""}</span></button>)}</div><button type="button" onClick={()=>d({type:"reset"})}>New picture</button><PictureTogether visuals={visuals} reduced={reduced}/></div>;
}
