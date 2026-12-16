import { WORLD_MAP_LAT_TOP, WORLD_MAP_WIDTH } from "@/lib/world-land";

// Equal Earth projection (Šavrič, Patterson & Jenny, 2018). This must match
// scripts/generate-world-map.js, which draws the land outline with it.
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;

function equalEarth(lon: number, lat: number): [number, number] {
  const lambda = (lon * Math.PI) / 180;
  const theta = Math.asin(M * Math.sin((lat * Math.PI) / 180));
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  return [
    (lambda * Math.cos(theta)) /
      (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))),
    theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)),
  ];
}

const SCALE = WORLD_MAP_WIDTH / (2 * equalEarth(180, 0)[0]);
const Y_TOP = equalEarth(0, WORLD_MAP_LAT_TOP)[1];

/** Where a longitude/latitude (in degrees) falls on the map, in viewBox units. */
export function projectToMap(lon: number, lat: number) {
  const [x, y] = equalEarth(lon, lat);
  return { x: WORLD_MAP_WIDTH / 2 + SCALE * x, y: SCALE * (Y_TOP - y) };
}
