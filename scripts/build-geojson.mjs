// Converts geoBoundaries (gbOpen, ODbL, © OpenStreetMap contributors) KGZ ADM1 TopoJSON
// from @paramira/geo-packs into GeoJSON used by the interactive map.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
const [src, out] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(src, "utf8"));
const ids = {"Chuy Region":"chuy","Issyk-Kul Region":"issyk-kul","Naryn Region":"naryn","Talas Region":"talas","Jalal-Abad Region":"jalal-abad","Osh Region":"osh","Batken Region":"batken"};
const fc = feature(topo, topo.objects.adm1);
const round = (c) => Array.isArray(c[0]) ? c.map(round) : [Math.round(c[0]*1e4)/1e4, Math.round(c[1]*1e4)/1e4];
fc.features = fc.features.map(f => ({ type: "Feature", properties: { id: ids[f.properties.name], name: f.properties.name }, geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) } }));
fc.attribution = "Boundaries: geoBoundaries (gbOpen) — © OpenStreetMap contributors, ODbL 1.0. Not an official boundary.";
writeFileSync(out, JSON.stringify(fc));
console.log(fc.features.map(f=>f.properties.id), out);
