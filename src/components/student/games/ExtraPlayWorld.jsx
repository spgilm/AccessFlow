/** Registry of the additional play worlds; IDs are used by navigation and browser tests. */
import { Pizza, Room, Puzzle, Coloring } from "./CreativePlayWorlds.jsx";
import { Pet, Bus, Cafe, Town } from "./EverydayPlayWorlds.jsx";
import { Music } from "./MusicPlayWorld.jsx";
import LaundryWorld from "./LaundryWorld.jsx";
import OutingWorld from "./OutingWorld.jsx";
import LunchWorld from "./LunchWorld.jsx";

const worlds = [
  { id: "music", label: "Music maker", art: "music", Component: Music },
  { id: "pizza", label: "Pizza kitchen", art: "pizza", Component: Pizza },
  { id: "pet", label: "My pet", art: "cat", Component: Pet },
  { id: "bus", label: "Bus adventure", art: "bus", Component: Bus },
  { id: "room", label: "My room", art: "sofa", Component: Room },
  { id: "puzzle", label: "Picture pairs", art: "memory", Component: Puzzle },
  { id: "color", label: "Coloring studio", art: "mosaic", Component: Coloring },
  { id: "cafe", label: "My café", art: "cup", Component: Cafe },
  { id: "town", label: "My town", art: "home", Component: Town },
  { id: "laundry", label: "Laundry room", art: "laundry", Component: LaundryWorld },
  { id: "outing", label: "Plan an outing", art: "calendar", Component: OutingWorld },
  { id: "lunch", label: "Pack a lunch", art: "food", Component: LunchWorld },
];
export const extraWorlds = worlds.map(({ id, label, art }) => ({ id, label, art }));

export function ExtraPlayWorld({ world, ...props }) {
  const Game = worlds.find(entry => entry.id === world)?.Component;
  return Game ? <Game {...props} /> : null;
}
