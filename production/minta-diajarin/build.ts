import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { ActionDef, SceneDoc, SequenceDoc, ToonDoc } from "@anime-studio/core";
import { cartoonCharacter, type CartoonLook } from "@anime-studio/kit";

const ROOT = dirname(new URL(import.meta.url).pathname);
const OUT = join(ROOT, "out");
const W = 1080, H = 1920, FPS = 30;
const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const layer = (id: string, art: string, z: number) => ({ id, art, z });

const LOOKS: Record<string, CartoonLook> = {
  raka: { name: "Raka", build: "man", skin: "#e9b48f", hair: "sidePart", hairColor: "#3a2a20", top: "shirt", topColor: "#e5674a", bottom: "pants", bottomColor: "#333a4a", shoes: "sneakers", shoeColor: "#eeeeee" },
  sinta: { name: "Sinta", build: "woman", female: true, skin: "#c48762", hair: "long", hairColor: "#20150f", top: "blouse", topColor: "#9c7bf0", bottom: "skirt", bottomColor: "#2f6f6a", shoes: "sneakers", shoeColor: "#ffffff" },
  dimas: { name: "Dimas", build: "man", skin: "#b87850", hair: "buzz", hairColor: "#241a16", top: "hoodie", topColor: "#4a6fa8", bottom: "pants", bottomColor: "#333a4a", shoes: "sneakers", shoeColor: "#eeeeee" },
  bima: { name: "Bima", build: "man", skin: "#d29a72", hair: "spiky", hairColor: "#1c1a2e", top: "tee", topColor: "#3fbf92", bottom: "pants", bottomColor: "#343b55", shoes: "sneakers", shoeColor: "#ffffff" },
  arya: { name: "Arya", build: "man", skin: "#f0c29d", hair: "bald", hairColor: "#6b4a35", top: "jacket", topColor: "#d4b83f", bottom: "pants", bottomColor: "#3d4658", shoes: "sneakers", shoeColor: "#ffffff" },
};

function write(path: string, value: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(value, null, 2));
}

for (const [id, look] of Object.entries(LOOKS)) write(join(OUT, "characters", `${id}.toon.json`), cartoonCharacter(look));

const characters = Object.fromEntries(Object.keys(LOOKS).map((id) => [id, `./characters/${id}.toon.json`]));
const BG: Record<string, string> = {
  kamar: `<rect x="-300" y="-300" width="1680" height="2400" fill="#171c38"/><rect x="80" y="320" width="360" height="520" fill="#0d1428" stroke="#52608c" stroke-width="8"/><circle cx="260" cy="470" r="70" fill="#ffe9a8" opacity=".9"/><rect x="760" y="930" width="210" height="570" fill="#252d4a"/><circle cx="865" cy="890" r="150" fill="#ffd36b" opacity=".12"/>`,
  siang: `<rect x="-300" y="-300" width="1680" height="2400" fill="#b9d2ea"/><rect x="90" y="260" width="430" height="560" fill="#9ed8ff" stroke="#fff" stroke-width="16"/><rect x="0" y="1420" width="1500" height="1000" fill="#bc9467"/><rect x="720" y="400" width="280" height="420" fill="#e9eef6" stroke="#7e8ea5" stroke-width="10"/>`,
  kafe: `<rect x="-300" y="-300" width="1680" height="2400" fill="#3c2935"/><rect x="0" y="1420" width="1500" height="1000" fill="#573518"/><rect x="80" y="280" width="380" height="480" fill="#1a2740" stroke="#e7d4bb" stroke-width="10"/><circle cx="260" cy="220" r="180" fill="#ffd36b" opacity=".18"/><rect x="0" y="1150" width="1080" height="38" fill="#a9703f"/>`,
  pantry: `<rect x="-300" y="-300" width="1680" height="2400" fill="#f2e2ca"/><rect x="-100" y="600" width="1300" height="700" fill="#d2e9e2"/><rect x="80" y="190" width="900" height="350" fill="#fff" stroke="#c6cdd6" stroke-width="10"/><rect x="0" y="1420" width="1500" height="1000" fill="#cdd5de"/>`,
  taman: `<rect x="-300" y="-300" width="1680" height="2400" fill="#132030"/><circle cx="780" cy="280" r="76" fill="#f4f0dc"/><circle cx="780" cy="280" r="210" fill="#f4f0dc" opacity=".1"/><path d="M-300 1450 Q540 1370 1380 1450 V2400 H-300Z" fill="#315338"/><rect x="680" y="540" width="12" height="920" fill="#2a3350"/><circle cx="686" cy="520" r="46" fill="#ffeec8"/>`,
  atap: `<rect x="-300" y="-300" width="1680" height="2400" fill="#080d1c"/><circle cx="820" cy="300" r="75" fill="#f4f0dc"/><path d="M-300 1450 H1380 V2400 H-300Z" fill="#242c48"/><path d="M0 800H220V1450H0ZM260 650H480V1450H260ZM520 780H720V1450H520ZM760 590H980V1450H760Z" fill="#111a2c"/>`,
};

function scene(id: string, duration: number, bg: string, actors: any[], script: ActionDef[], camera?: any): SceneDoc {
  const arts = `<g stroke="#2b2238" stroke-linejoin="round">${BG[bg]}<path d="M-300 1500 H1380" stroke="#2b2238" stroke-width="8"/></g>`;
  return { format: "toon-scene", version: 1, width: W, height: H, fps: FPS, duration, background: "#151a32", characters, camera: camera ?? { x: 540, y: 960, zoom: 0.8 }, layers: [layer("set", arts, -100)], actors, script } as SceneDoc;
}
const play = (at: number, actor: string, clip: string, o: object = {}) => ({ at, actor, action: "play", clip, ...o }) as ActionDef;
const pose = (at: number, actor: string, value: string, duration = 0.25) => ({ at, actor, action: "pose", control: "emotion", value, duration }) as ActionDef;
const say = (at: number, actor: string, text: string, duration: number) => ({ at, actor, action: "say", text, duration }) as ActionDef;
const look = (at: number, actor: string, target: string) => ({ at, actor, action: "lookAt", target }) as ActionDef;

const base = (actors: any[], extra: ActionDef[] = []) => [
  ...actors.map((a) => play(0, a.id, "idle", { loop: true, layer: -1, fadeIn: 0 })),
  ...actors.map((a) => pose(0, a.id, "neutral", 0)),
  ...extra,
];

const scenes: Record<string, SceneDoc> = {};
scenes.s1 = scene("s1", 6, "kamar", [{ id: "raka", character: "raka", x: 540, y: 1500, scale: 0.95 }], [
  ...base([{ id: "raka" }]), pose(0.1, "raka", "surprised"), say(0.2, "raka", "Lo udah hafal semua pujian yang pernah lo kirim.", 2.4), say(2.8, "raka", "Dan lo masih bingung kenapa dia nggak pernah nanya balik.", 2.6),
]);
scenes.s2 = scene("s2", 10, "siang", [{ id: "raka", character: "raka", x: 350, y: 1500, scale: 0.95 }], [
  ...base([{ id: "raka" }]), pose(0.1, "raka", "annoyed"), say(0.2, "raka", "Lo bilang dia cantik. Dibales makasih. Lo bilang suaranya enak didengar. Dibales makasih.", 5.0), say(5.4, "raka", "Lo bilang dia beda dari yang lain. Dibales makasih. Habis itu garing.", 4.1),
]);
scenes.s3 = scene("s3", 6, "kafe", [{ id: "sinta", character: "sinta", x: 650, y: 1500, scale: 0.95 }, { id: "raka", character: "raka", x: 300, y: 1500, scale: 0.82 }], [
  ...base([{ id: "sinta" }, { id: "raka" }]), look(0.1, "raka", "sinta"), pose(0.1, "sinta", "happy"), say(0.2, "raka", "Ada satu kalimat yang bikin dia inget lo lama.", 2.7), say(3.1, "raka", "Dan itu bukan pujian.", 1.7),
]);
scenes.s4 = scene("s4", 11, "pantry", [{ id: "raka", character: "raka", x: 500, y: 1500, scale: 0.95 }], [
  ...base([{ id: "raka" }]), pose(0.1, "raka", "surprised"), say(0.2, "raka", "Cek dulu dia jago apa. Masak, foto, main gitar.", 3.9), say(4.4, "raka", "Terus kirim gini. Punyaku selalu lembek, rahasianya apa sih?", 5.7),
]);
scenes.s5 = scene("s5", 10, "kamar", [{ id: "dimas", character: "dimas", x: 540, y: 1500, scale: 0.95 }], [
  ...base([{ id: "dimas" }]), pose(0.1, "dimas", "determined"), say(0.2, "dimas", "Perhatiin tiga hal. Dia jelasin panjang? Dia seneng diajarin.", 4.1), say(4.6, "dimas", "Dia bales singkat? Dia sopan, bukan tertarik. Dia nggak bales? Jangan kirim lagi.", 5.0),
]);
scenes.s6 = scene("s6", 7, "taman", [{ id: "bima", character: "bima", x: 540, y: 1500, scale: 0.92 }], [
  ...base([{ id: "bima" }]), pose(0.1, "bima", "sad"), say(0.2, "bima", "Dan ini yang paling penting. Jangan pura-pura bodoh soal hal yang lo udah bisa.", 4.6), say(4.9, "bima", "Dia bakal tahu, dan lo kelihatan ngejar pujian.", 1.8),
]);
scenes.s7 = scene("s7", 6, "atap", [{ id: "arya", character: "arya", x: 540, y: 1500, scale: 0.95 }], [
  ...base([{ id: "arya" }]), pose(0.1, "arya", "happy"), say(0.2, "arya", "Orang lebih inget murid yang dia ajarin, daripada fans yang muji dia.", 5.0),
]);
scenes.s8 = scene("s8", 2, "kamar", [{ id: "sinta", character: "sinta", x: 540, y: 1500, scale: 0.9 }], [
  ...base([{ id: "sinta" }]), pose(0.1, "sinta", "happy"), say(0.2, "sinta", "Simpen kalimat tadi. Buat dia yang jago sesuatu.", 1.6),
]);

for (const [id, doc] of Object.entries(scenes)) write(join(OUT, `${id}.scene.json`), doc);
const sequence: SequenceDoc = {
  format: "toon-sequence", version: 1, width: W, height: H, fps: FPS,
  scenes: Object.fromEntries(Object.keys(scenes).map((id) => [id, `./${id}.scene.json`])),
  shots: Object.keys(scenes).map((id, i) => ({ scene: id, transition: i === 0 ? undefined : { type: "cut" } })),
};
write(join(OUT, "minta-diajarin.sequence.json"), sequence);
console.log(resolve(OUT));
