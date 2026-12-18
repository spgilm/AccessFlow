/** Play world navigation. Leaving a world unmounts its local activity state. */
import {usePresentationSuspended} from "../../../hooks/usePresentationSuspended.js";
import { useEffect, useRef, useState } from "react";
import { shouldShowVisuals } from "../../../data/displaySettings.js";
import { ExtraPlayWorld, extraWorlds } from "./ExtraPlayWorld.jsx";
import MemberIllustration from "../MemberIllustration.jsx";
import { Shop, Garden, Mosaic } from "./CorePlayWorlds.jsx";

const worlds = [
  { id: "shop", label: "My shop", art: "shopping" },
  { id: "garden", label: "My garden", art: "sunflower" },
  { id: "mosaic", label: "Make a picture", art: "mosaic" },
];
const allWorlds = [...worlds, ...extraWorlds];

function WorldButton({ world, visuals, onOpen }) {
  return (
    <button type="button" data-world={world.id} onClick={() => onOpen(world.id)}>
      {visuals ? <MemberIllustration name={world.art} /> : null}
      <span>{world.label}</span>
    </button>
  );
}

/** Select a world and return keyboard focus to its launch button on exit. */
export default function MemberPlayLab({ displaySettings,suspended=false }) {
  const [world, setWorld] = useState(null);
  const [more, setMore] = useState(false);
  const [page, setPage] = useState(0);
  const root=useRef(null);
  const blocked=usePresentationSuspended(root,suspended);
  const heading = useRef(null);
  const launch = useRef(null);
  const returnId = useRef(null);
  const visuals = shouldShowVisuals(displaySettings);
  const reduced = displaySettings?.reducedChoiceMode === true;

  useEffect(() => {
    if (world) {
      heading.current?.focus();
    } else if (returnId.current) {
      launch.current?.querySelector('[data-world="' + returnId.current + '"]')?.focus();
      returnId.current = null;
    }
  }, [world]);

  function openWorld(id) {
    returnId.current = id;
    setWorld(id);
  }

  const visibleExtraWorlds = reduced ? extraWorlds.slice(page * 2, page * 2 + 2) : extraWorlds;

  return (
    <section ref={root} className="af-play-lab" aria-label="Play worlds" data-active-world={world ?? "none"}>
      {!world ? (
        <div ref={launch} className="af-world-launch">
          <h3>Play worlds</h3>
          <div className="af-world-picker">
            {worlds.map(entry => (
              <WorldButton key={entry.id} world={entry} visuals={visuals} onOpen={openWorld} />
            ))}
          </div>
          <button type="button" className="af-more-worlds" aria-expanded={more} onClick={() => setMore(value => !value)}>
            {more ? "Fewer worlds" : "More play worlds"}
          </button>
          {more ? (
            <>
              <div className="af-extra-world-picker af-world-picker">
                {visibleExtraWorlds.map(entry => (
                  <WorldButton key={entry.id} world={entry} visuals={visuals} onOpen={openWorld} />
                ))}
              </div>
              {reduced ? (
                <button type="button" onClick={() => setPage(value => (value + 1) % Math.ceil(extraWorlds.length / 2))}>
                  Next worlds
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : (
        <>
          <div className="af-world-header">
            <h3 tabIndex={-1} ref={heading}>{allWorlds.find(entry => entry.id === world)?.label}</h3>
            <button type="button" className="af-world-back" onClick={() => setWorld(null)}>Back</button>
          </div>
          <p className="af-world-caption">Just for fun · Nothing saved</p>
          {world === "shop" ? <Shop visuals={visuals} reduced={reduced} />
            : world === "garden" ? <Garden visuals={visuals} />
            : world === "mosaic" ? <Mosaic visuals={visuals} reduced={reduced} />
            : <ExtraPlayWorld key={world} world={world} visuals={visuals} reduced={reduced} suspended={blocked}/>}
        </>
      )}
    </section>
  );
}
