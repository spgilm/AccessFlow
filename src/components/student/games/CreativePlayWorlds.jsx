/** Creative worlds share pure reducers; component state is discarded on exit. */
import {useReducer,useState} from "react";
import {Pic,Tile,Options,title,PlayTogetherControls} from "./PlayWorldControls.jsx";
import {PizzaScene,ColorScene,RoomBackdrop} from "./PlayScenes.jsx";
import {roomThemes,paintParts} from "../../../utils/playScene.js";
import {toppings,initialPizza,pizzaAction,furnishings,initialRoom,roomAction,puzzleDeck,initialPuzzle,puzzleAction,colors,initialColor,colorAction,initialTogether,togetherAction,togetherShapes,homeRooms,homeDecor,initialHome,homeAction,storyChoices,initialStory,storyAction} from "../../../utils/extraPlayWorlds.js";

/** Choose and remove toppings; bake is voluntary and locks the current pretend pizza until reset. */
export function Pizza({visuals,reduced}){
 const [s,d]=useReducer(pizzaAction,undefined,initialPizza);
 return <div className="af-world-game af-pizza"><div className="af-pizza-preview" role="img" aria-label={(s.baked?"Baked pizza":"Pizza base")+(s.toppings.length?" with "+s.toppings.map(title).join(", "):"")}>{visuals?<PizzaScene toppings={s.toppings} baked={s.baked}/>:<strong>Pizza {s.toppings.map(title).join(", ")}</strong>}</div><p role="status">{s.baked?"Pizza ready!":s.toppings.length?s.toppings.map(title).join(", "):"Choose toppings."}</p>{!s.baked?<><Options items={toppings} reduced={reduced} render={t=><Tile key={t} id={t} visuals={visuals} label={title(t)} pressed={s.toppings.includes(t)} onClick={()=>d({type:"toggle",id:t})}/>}/><div className="af-world-actions"><Tile id="clock" visuals={visuals} label="Bake" onClick={()=>d({type:"bake"})}/></div></>:null}<button type="button" onClick={()=>d({type:"reset"})}>New pizza</button><PlayTogetherControls/></div>;
}

/** Optional home with separate room layouts and a choice of decorate or interact mode. */
function MyHome({visuals,reduced}){
 const [state,dispatch]=useReducer(homeAction,undefined,initialHome),[tool,setTool]=useState("interact");
 const room=homeRooms[state.room],current=state.rooms[state.room];
 return <details className="af-scene-options af-my-home"><summary>Explore My Home</summary>
 <div className="af-world-game">
 <Options items={Object.entries(homeRooms)} reduced={reduced} render={([id,r])=><Tile key={id} id={r.art} label={r.label} visuals={visuals} pressed={state.room===id} onClick={()=>{dispatch({type:"visit",room:id});setTool("interact");}}/>}/>
 <h4>{room.label}</h4><p role="status">{state.message}</p>
 <div className={"af-room-board"+(visuals?" af-room-scene":"")} role="group" aria-label="Home spaces" data-home-room={state.room}>
 {visuals?<RoomBackdrop theme="blue"/>:null}
 {current.objects.map((item,index)=><button key={index} type="button" data-home-object={item??"empty"} aria-label={"Space "+(index+1)+": "+(item?title(item):"Empty")} onClick={()=>dispatch(tool==="interact"?{type:"interact",index}:{type:"place",index,item:tool==="erase"?null:tool})}>{item?<><Pic id={item} visuals={visuals}/><span>{title(item)}</span></>:<span>Empty</span>}</button>)}
 </div>
 <p>Decoration: {current.decor?title(current.decor):"None"} {current.decor?<Pic id={current.decor} visuals={visuals}/>:null}</p>
 <details className="af-scene-options"><summary>Make it your own</summary>
 <p>Choose an item, then choose a space.</p>
 <Options items={[...room.objects,"erase"]} reduced={reduced} render={id=><Tile key={id} id={id==="erase"?"clear":id} label={id==="erase"?"Erase":title(id)} visuals={visuals} pressed={tool===id} onClick={()=>setTool(id)}/>}/>
 <div className="af-world-actions"><button type="button" aria-pressed={tool==="interact"} onClick={()=>setTool("interact")}>Use objects</button></div>
 <h4>Decoration</h4><Options items={[...homeDecor,"none"]} reduced={reduced} render={id=><Tile key={id} id={id==="none"?"clear":id} label={id==="none"?"No decoration":title(id)} visuals={visuals} pressed={(current.decor??"none")===id} onClick={()=>dispatch({type:"decorate",item:id==="none"?null:id})}/>}/>
 </details>
 <div className="af-world-actions"><button type="button" onClick={()=>dispatch({type:"rest"})}>Take a quiet break</button><button type="button" onClick={()=>{dispatch({type:"reset"});setTool("interact");}}>New home</button></div>
 </div></details>;
}
/** Build a bounded picture story alone or with a nearby partner. No recording or assessment. */
function StoryTogether({visuals,reduced}){
 const [state,dispatch]=useReducer(storyAction,undefined,initialStory);
 return <details className="af-scene-options af-story-together"><summary>Make a story together</summary><div className="af-world-game">
 <p>Choose a picture to add to your story. Play alone or take turns.</p>
 <p role="status">Turn {state.turn+1} · {state.pages.length} of 6 pictures</p>
 <Options items={storyChoices} reduced={reduced} render={choice=><Tile key={choice.id} id={choice.art} label={choice.label} visuals={visuals} disabled={state.pages.length>=6} onClick={()=>dispatch({type:"add",id:choice.id})}/>}/>
 <ol className="af-story-pages" aria-label="Your story">{state.pages.map((id,index)=>{const choice=storyChoices.find(c=>c.id===id);return <li key={index}><Pic id={choice.art} visuals={visuals}/><span>{choice.line}</span></li>;})}</ol>
 <div className="af-world-actions"><button type="button" onClick={()=>dispatch({type:"pass"})}>Pass turn</button><button type="button" disabled={!state.pages.length} onClick={()=>dispatch({type:"undo"})}>Undo last picture</button><button type="button" onClick={()=>dispatch({type:"reset"})}>New story</button></div>
 </div></details>;
}

/** Place or erase furnishings in four spaces. Theme choice changes presentation only. */
export function Room({visuals,reduced}){
 const [s,d]=useReducer(roomAction,undefined,initialRoom),[item,setItem]=useState("sofa"),[theme,setTheme]=useState("blue");
 return <div className="af-world-game af-room"><Options items={[...furnishings,"erase"]} reduced={reduced} render={v=><Tile key={v} id={v==="erase"?"clear":v} label={v==="erase"?"Erase":title(v)} visuals={visuals} pressed={item===v} onClick={()=>setItem(v)}/>}/><div className={"af-room-board"+(visuals?" af-room-scene":"")} role="group" aria-label="Room spaces" data-room-theme={theme}>{visuals?<RoomBackdrop theme={theme}/>:null}{s.map((v,i)=><button key={i} type="button" data-item={v??"empty"} aria-label={"Space "+(i+1)+": "+(v?title(v):"Empty")+". Place "+item} onClick={()=>d({type:"place",index:i,item:item==="erase"?null:item})}>{v?<><Pic id={v} visuals={visuals}/><span>{title(v)}</span></>:<span>+</span>}</button>)}</div><button type="button" onClick={()=>d({type:"reset"})}>New room</button><details className="af-scene-options"><summary>Room color</summary><Options items={roomThemes} reduced={reduced} render={c=><button key={c.id} type="button" aria-pressed={theme===c.id} onClick={()=>setTheme(c.id)}>{visuals?<span className="af-scene-swatch" style={{background:c.fill}} aria-hidden="true"/>:null}{c.label}</button>}/></details><MyHome visuals={visuals} reduced={reduced}/></div>;
}

/** Keep mismatched cards visible until the member explicitly chooses to close them. */
export function Puzzle({visuals}){
 const [s,d]=useReducer(puzzleAction,undefined,initialPuzzle);
 return <div className="af-world-game af-pairs"><p role="status">{s.matched.length===puzzleDeck.length?"All pairs found!":s.open.length===2?"Try another pair.":"Find matching pictures."}</p><div className="af-pairs-board" role="group" aria-label="Picture cards">{puzzleDeck.map((v,i)=>{const matched=s.matched.includes(i),revealed=matched||s.open.includes(i);return <button key={i} type="button" aria-label={"Card "+(i+1)+": "+(revealed?title(v):"Hidden")+(matched?", matched":"")} data-revealed={revealed} data-matched={matched} aria-disabled={matched} onClick={()=>d({type:"flip",index:i})}>{revealed?<><Pic id={v} visuals={visuals}/><span>{title(v)}</span></>:<span>?</span>}</button>;})}</div><div className="af-world-actions"><button type="button" disabled={s.open.length!==2} onClick={()=>d({type:"close"})}>Turn cards back</button><button type="button" onClick={()=>d({type:"reset"})}>Play again</button></div><PlayTogetherControls/></div>;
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
 return <div className="af-world-game af-coloring"><Options items={[...colors,"erase"]} reduced={reduced} render={v=><button type="button" key={v} data-paint={v} aria-pressed={color===v} onClick={()=>setColor(v)}>{visuals?<span className="af-paint-swatch" aria-hidden="true"/>:null}{v==="erase"?"Erase":title(v)}</button>}/>{visuals?<ColorScene cells={s}/>:null}<div className="af-color-board" role="group" aria-label="Coloring picture">{s.map((v,i)=><button type="button" key={i} data-paint={v??"empty"} aria-label={paintParts[i]+": "+(v?title(v):"Uncolored")} onClick={()=>d({type:"paint",index:i,color:color==="erase"?null:color})}>{visuals?<span aria-hidden="true">{["☁","☀","♡","⌂","✿","♧"][i]}</span>:null}<span>{paintParts[i]}{v?" · "+title(v):""}</span></button>)}</div><button type="button" onClick={()=>d({type:"reset"})}>New picture</button><PictureTogether visuals={visuals} reduced={reduced}/><StoryTogether visuals={visuals} reduced={reduced}/></div>;
}
