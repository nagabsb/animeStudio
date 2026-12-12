import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ActionDef, SceneDoc, SequenceDoc } from "@anime-studio/core";
import { cartoonCharacter, type CartoonLook } from "@anime-studio/kit";

const ROOT = dirname(new URL(import.meta.url).pathname);
const OUT = join(ROOT, "out");
const AUDIO = join(ROOT, "audio");
const W = 1080, H = 1920, FPS = 30;
const write = (p: string, x: unknown) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(x, null, 2)); };
const copyAudio = (id: string) => { const src = join(AUDIO, `vo-${id}.mp3`); const dst = join(OUT, "audio", `vo-${id}.mp3`); mkdirSync(dirname(dst), { recursive: true }); copyFileSync(src, dst); return `audio/vo-${id}.mp3`; };
const dur = (id: string) => Number(readFileSync(join(AUDIO, `vo-${id}.dur`), "utf8"));

const looks: Record<string, CartoonLook> = {
  raka: { name: "Raka", build: "man", skin: "#e9b48f", hair: "sidePart", hairColor: "#3a2a20", top: "shirt", topColor: "#e5674a", bottom: "pants", bottomColor: "#333a4a", shoes: "sneakers", shoeColor: "#eeeeee" },
  sinta: { name: "Sinta", build: "woman", female: true, skin: "#c48762", hair: "long", hairColor: "#20150f", top: "blouse", topColor: "#9c7bf0", bottom: "skirt", bottomColor: "#2f6f6a", shoes: "sneakers", shoeColor: "#ffffff" },
};
const characters: Record<string, string> = {};
for (const [id, look] of Object.entries(looks)) { write(join(OUT, "characters", `${id}.toon.json`), cartoonCharacter(look)); characters[id] = `./characters/${id}.toon.json`; }

const bgs: Record<string, string> = {
  kafe: `<rect x="-300" y="-300" width="1680" height="2400" fill="#3c2935"/><rect x="-300" y="1500" width="1680" height="1200" fill="#573518"/><rect x="80" y="280" width="360" height="520" fill="#182844" stroke="#e7d4bb" stroke-width="10"/><circle cx="260" cy="220" r="180" fill="#ffd36b" opacity=".15"/><rect x="0" y="1150" width="1080" height="40" fill="#a9703f"/>`,
  taman: `<rect x="-300" y="-300" width="1680" height="2400" fill="#132030"/><circle cx="780" cy="280" r="76" fill="#f4f0dc"/><circle cx="780" cy="280" r="210" fill="#f4f0dc" opacity=".1"/><path d="M-300 1450 Q540 1370 1380 1450 V2400 H-300Z" fill="#315338"/><rect x="680" y="540" width="12" height="920" fill="#2a3350"/><circle cx="686" cy="520" r="46" fill="#ffeec8"/>`,
  halte: `<rect x="-300" y="-300" width="1680" height="2400" fill="#141a22"/><rect x="-300" y="1500" width="1680" height="1200" fill="#202936"/><path d="M0 300h1080M0 520h1080M0 740h1080" stroke="#273342" stroke-width="20"/><rect x="760" y="500" width="12" height="1000" fill="#242c38"/><circle cx="766" cy="480" r="46" fill="#cfe4ff"/>`,
  atap: `<rect x="-300" y="-300" width="1680" height="2400" fill="#080d1c"/><circle cx="820" cy="300" r="75" fill="#f4f0dc"/><path d="M-300 1500H1380V2400H-300Z" fill="#242c48"/><path d="M0 800H220V1500H0ZM260 650H480V1500H260ZM520 780H720V1500H520ZM760 590H980V1500H760Z" fill="#111a2c"/>`,
};
const setLayer = (bg: string) => `<g>${bgs[bg]}<path d="M-300 1500 H1380" stroke="#2b2238" stroke-width="8"/></g>`;
const say = (at: number, actor: string, text: string, audio: string, duration: number): ActionDef => ({ at, actor, action: "say", text, audio, duration });
const pose = (at: number, actor: string, value: string): ActionDef => ({ at, actor, action: "pose", control: "emotion", value, duration: 0.25 });
const look = (at: number, actor: string, target: string): ActionDef => ({ at, actor, action: "lookAt", target });

const lines = [
  { id: "01", bg: "kafe", text: "Cewek ngasih kode mau dicium, kamu sadar nggak?", actor: "raka", at: 0.25, pose: "surprised", actors: [{ id: "raka", character: "raka", x: 350 }, { id: "sinta", character: "sinta", x: 760 }] },
  { id: "02", bg: "kafe", text: "Kodenya bukan kata-kata, tapi gerakan matanya.", actor: "raka", at: 0.25, pose: "surprised", actors: [{ id: "raka", character: "raka", x: 350 }, { id: "sinta", character: "sinta", x: 760 }] },
  { id: "03", bg: "taman", text: "Dia udah natap kamu lama, kok kamu malah salah tingkah?", actor: "raka", at: 0.25, pose: "annoyed", actors: [{ id: "raka", character: "raka", x: 360 }, { id: "sinta", character: "sinta", x: 740 }] },
  { id: "04", bg: "halte", text: "Momen kayak gini jangan langsung kamu anggap pasti.", actor: "raka", at: 0.25, pose: "calm", actors: [{ id: "raka", character: "raka", x: 540 }, { id: "sinta", character: "sinta", x: 820 }] },
  { id: "05", bg: "taman", text: "Pertama, dia menatap satu mata, pindah ke mata satunya.", actor: "raka", at: 0.25, pose: "serene", actors: [{ id: "raka", character: "raka", x: 360 }, { id: "sinta", character: "sinta", x: 700 }] },
  { id: "06", bg: "taman", text: "Kedua, tatapannya turun sebentar ke bibir.", actor: "raka", at: 0.25, pose: "surprised", actors: [{ id: "raka", character: "raka", x: 360 }, { id: "sinta", character: "sinta", x: 700 }] },
  { id: "07", bg: "atap", text: "Itu bisa jadi tanda dia nyaman dan tertarik, tapi bukan izin otomatis.", actor: "raka", at: 0.25, pose: "determined", actors: [{ id: "raka", character: "raka", x: 350 }, { id: "sinta", character: "sinta", x: 750 }] },
  { id: "08", bg: "kafe", text: "Jangan main tebak-tebakan. Tanyakan dengan santai.", actor: "raka", at: 0.25, pose: "calm", actors: [{ id: "raka", character: "raka", x: 360 }, { id: "sinta", character: "sinta", x: 740 }] },
  { id: "09", bg: "kafe", text: "Kamu boleh aku cium?", actor: "raka", at: 0.25, pose: "calm", actors: [{ id: "raka", character: "raka", x: 420 }, { id: "sinta", character: "sinta", x: 660 }] },
  { id: "10", bg: "halte", text: "Kalau dia mundur atau bilang tidak, hormati dan berhenti.", actor: "raka", at: 0.25, pose: "determined", actors: [{ id: "raka", character: "raka", x: 350 }, { id: "sinta", character: "sinta", x: 760 }] },
  { id: "11", bg: "atap", text: "Simpan ini buat belajar membaca kode saat PDKT.", actor: "raka", at: 0.25, pose: "happy", actors: [{ id: "raka", character: "raka", x: 430 }, { id: "sinta", character: "sinta", x: 700 }] },
];
const scenes: Record<string, SceneDoc> = {};
let clock = 0;
for (const l of lines) {
  const duration = dur(l.id) + 0.45;
  const audioPath = copyAudio(l.id);
  const actors = l.actors.map((a) => ({ ...a, y: 1500, scale: 0.9 }));
  const script: ActionDef[] = [
    { at: 0, actor: "raka", action: "play", clip: "idle", loop: true, layer: -1, fadeIn: 0 },
    { at: 0, actor: "sinta", action: "play", clip: "idle", loop: true, layer: -1, fadeIn: 0 },
    pose(0.05, l.actor, l.pose),
    look(0.05, "raka", "sinta"), look(0.05, "sinta", "raka"),
    say(l.at, l.actor, l.text, `vo-${l.id}`, dur(l.id)),
  ];
  const id = `s${l.id}`;
  scenes[id] = { format: "toon-scene", version: 1, width: W, height: H, fps: FPS, duration, background: "#101728", characters, audio: { [`vo-${l.id}`]: audioPath }, layers: [{ id: "set", art: setLayer(l.bg), z: -100 }], camera: { x: 540, y: 1050, zoom: 0.75 }, actors, script } as SceneDoc;
  write(join(OUT, `${id}.scene.json`), scenes[id]);
  clock += duration;
}
const sequence: SequenceDoc = { format: "toon-sequence", version: 1, width: W, height: H, fps: FPS, scenes: Object.fromEntries(Object.keys(scenes).map((id) => [id, `./${id}.scene.json`] as const)), shots: Object.keys(scenes).map((scene, i) => ({ scene, transition: i ? { type: "cut" } : undefined })) };
write(join(OUT, "kode-cewek-dicium.sequence.json"), sequence);
console.log("duration", clock, "scenes", Object.keys(scenes).length);
