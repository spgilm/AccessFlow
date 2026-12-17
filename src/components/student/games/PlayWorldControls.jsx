/** Shared native controls for play worlds. Art can be hidden independently of labels. */
import { useState } from "react";
import MemberIllustration from "../MemberIllustration.jsx";

const labels = {
  cheese: "Cheese", tomato: "Tomato", mushroom: "Mushroom", pepper: "Pepper",
  sofa: "Sofa", lamp: "Lamp", plant: "Plant", book: "Books",
  cup: "Drink", bread: "Toast", food: "Fruit",
  star: "Star", heart: "Heart", circle: "Circle",
  blue: "Blue", pink: "Pink", green: "Green", yellow: "Yellow",
};

export const title = id => labels[id] ?? id;

export function Pic({ id, visuals }) {
  const illustration = id === "plant" ? "sunflower" : id;
  return visuals ? <MemberIllustration name={illustration} /> : null;
}

export function Tile({ id, label, visuals, onClick, pressed, disabled, ariaLabel, focusTarget=false }) {
  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel ?? label} aria-pressed={pressed} disabled={disabled} data-focus-recovery-target={focusTarget?true:undefined}>
      <Pic id={id} visuals={visuals} />
      <span>{label}</span>
    </button>
  );
}

/** Show two items at a time in reduced-choice mode without removing options. */
export function Options({ items, reduced, render }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(items.length / 2));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleItems = reduced ? items.slice(currentPage * 2, currentPage * 2 + 2) : items;

  return (
    <>
      <div className="af-world-tiles">{visibleItems.map(render)}</div>
      {reduced && items.length > 2 ? (
        <button type="button" onClick={() => setPage((currentPage + 1) % pageCount)}>
          More choices
        </button>
      ) : null}
    </>
  );
}
