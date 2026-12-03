/**
 * Seed: contenido base (FAQ, novedades) y, opcionalmente (SEED_DEMO=1), una cuenta demo con
 * DATOS DE EJEMPLO FICTICIOS para capturas y pruebas. No representan a ningún piloto real.
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

const FAQ = [
  ["¿Cómo registro un cambio de reglaje?", "Abre el setup actual y pulsa «Duplicar». Cambia solo los parámetros modificados y guarda con un nombre descriptivo. Así el comparador mostrará exactamente qué cambió."],
  ["¿Cómo cuento los clics?", "RACESETUP recomienda contar los clics desde totalmente cerrado (girando en sentido horario hasta el tope). Lo importante es usar siempre el mismo criterio; anótalo en observaciones si usas otro."],
  ["¿Puedo importar tiempos de mi cronómetro?", "Puedes importar archivos CSV o TXT con una columna de tiempo por vuelta. No hay integración directa con dispositivos: exporta los datos a CSV desde tu herramienta y asigna las columnas en la importación."],
  ["¿El asistente me dice qué reglaje poner?", "No. El asistente explica parámetros y analiza tus datos, pero nunca recomienda ajustes mecánicos. Esas decisiones deben tomarse con un técnico cualificado."],
  ["¿Funciona sin conexión?", "La aplicación se puede instalar y muestra una pantalla sin conexión cuando no hay red. Para guardar datos necesitas conexión: así tus registros quedan siempre a salvo en el servidor."],
  ["¿Cómo exporto o borro mis datos?", "En Perfil puedes descargar todos tus datos (JSON) y tus vueltas (CSV), y eliminar tu cuenta con todos sus datos de forma permanente."],
];

async function main() {
  if ((await prisma.contentBlock.count()) === 0) {
    await prisma.contentBlock.createMany({
      data: [
        ...FAQ.map(([title, body], i) => ({ kind: "faq", title, body, position: i })),
        { kind: "changelog", title: "RACESETUP 1.0", body: "Primera versión: motos, suspensión, geometría, neumáticos, jornadas, tiempos con importación CSV, comparador, informes PDF y asistente local.", position: 0 },
      ],
    });
    console.log("✔ Contenido base creado");
  }

  if (process.env.SEED_DEMO === "1") {
    const email = "demo@racesetup.local";
    await prisma.trackday.deleteMany({ where: { user: { email } } });
    await prisma.user.deleteMany({ where: { email } });
    const user = await prisma.user.create({ data: { email, name: "Piloto Demo", passwordHash: await hashPassword(process.env.DEMO_PASSWORD ?? "DemoRacesetup2026") } });
    const uid = user.id;
    const moto = await prisma.motorcycle.create({ data: { userId: uid, brand: "Yamaha", model: "YZF-R6", year: 2017, displacement: 599, category: "SUPERSPORT", nickname: "Moto de ejemplo", notes: "Datos de ejemplo ficticios para demostración." } });
    const pit = await prisma.motorcycle.create({ data: { userId: uid, brand: "Pitbike", model: "140 R", year: 2022, displacement: 140, category: "PITBIKE" } });
    await prisma.component.createMany({
      data: [
        { userId: uid, motorcycleId: moto.id, type: "Horquilla", brand: "Original", model: "Cartucho de serie" },
        { userId: uid, motorcycleId: moto.id, type: "Amortiguador", brand: "Original", model: "Serie" },
        { userId: uid, motorcycleId: moto.id, type: "Escape", brand: "—", model: "Línea completa" },
      ],
    });
    const base = { userId: uid, motorcycleId: moto.id, forkSpringRate: 9.5, forkOilLevel: 120, shockSpringRate: 95, sagFrontStatic: 28, sagRearStatic: 8, rearRideHeight: 642 };
    const s1 = await prisma.suspensionSetup.create({ data: { ...base, name: "Base circuito", date: new Date("2026-03-14T09:00:00Z"), forkPreload: 6, forkCompression: 10, forkRebound: 9, forkHeight: 5, shockPreload: 8, shockCompression: 12, shockRebound: 10, sagFrontRider: 34, sagRearRider: 27, notes: "Configuración de partida (ejemplo)." } });
    const s2 = await prisma.suspensionSetup.create({ data: { ...base, name: "Base + rebote trasero", date: new Date("2026-04-18T09:00:00Z"), forkPreload: 6, forkCompression: 10, forkRebound: 9, forkHeight: 5, shockPreload: 8, shockCompression: 12, shockRebound: 8, sagFrontRider: 34, sagRearRider: 27, notes: "Cambio registrado por el técnico (ejemplo)." } });
    const s3 = await prisma.suspensionSetup.create({ data: { ...base, name: "Altura horquilla +2", date: new Date("2026-05-23T09:00:00Z"), forkPreload: 6, forkCompression: 11, forkRebound: 9, forkHeight: 7, shockPreload: 8, shockCompression: 12, shockRebound: 8, sagFrontRider: 33, sagRearRider: 27 } });
    await prisma.geometryRecord.createMany({
      data: [
        { userId: uid, motorcycleId: moto.id, date: new Date("2026-03-10T12:00:00Z"), label: "Medición inicial", forkProtrusion: 5, rearRideHeight: 642, wheelbase: 1382, frontSprocket: 16, rearSprocket: 45, chainLinks: 112, measurementNotes: "Ejemplo: altura trasera medida del eje a la marca del colín." },
        { userId: uid, motorcycleId: moto.id, date: new Date("2026-04-15T12:00:00Z"), label: "Tras cambio de corona", forkProtrusion: 5, rearRideHeight: 643, wheelbase: 1388, frontSprocket: 16, rearSprocket: 46, chainLinks: 112 },
        { userId: uid, motorcycleId: moto.id, date: new Date("2026-05-20T12:00:00Z"), label: "Horquilla +2 mm", forkProtrusion: 7, rearRideHeight: 643, wheelbase: 1386, frontSprocket: 16, rearSprocket: 46, chainLinks: 112 },
      ],
    });
    const tf = await prisma.tire.create({ data: { userId: uid, motorcycleId: moto.id, position: "FRONT", brand: "Marca A", model: "Slick D", size: "120/70 R17", compound: "Medio", status: "EN_USO", wearPercent: 35, mountedAt: new Date("2026-04-17T00:00:00Z") } });
    const tr = await prisma.tire.create({ data: { userId: uid, motorcycleId: moto.id, position: "REAR", brand: "Marca A", model: "Slick T", size: "180/60 R17", compound: "Medio", status: "EN_USO", wearPercent: 55, mountedAt: new Date("2026-04-17T00:00:00Z") } });
    await prisma.tire.create({ data: { userId: uid, position: "REAR", brand: "Marca B", model: "Lluvia", size: "190/60 R17", status: "NUEVO", wearPercent: 0 } });
    await prisma.tireLog.createMany({
      data: [
        { userId: uid, tireId: tr.id, date: new Date("2026-04-18T10:00:00Z"), pressureCold: 1.5, pressureHot: 1.75, temperatureC: 70, wearPercent: 15, laps: 30 },
        { userId: uid, tireId: tr.id, date: new Date("2026-05-23T10:00:00Z"), pressureCold: 1.5, pressureHot: 1.8, temperatureC: 78, wearPercent: 40, laps: 65 },
        { userId: uid, tireId: tr.id, date: new Date("2026-06-20T10:00:00Z"), pressureCold: 1.45, pressureHot: 1.78, temperatureC: 82, wearPercent: 55, laps: 98 },
        { userId: uid, tireId: tf.id, date: new Date("2026-05-23T10:00:00Z"), pressureCold: 2.0, pressureHot: 2.25, temperatureC: 65, wearPercent: 25, laps: 65 },
      ],
    });
    const circuit = await prisma.circuit.create({ data: { userId: uid, name: "Circuito Demo Norte", location: "Ejemplo", country: "España", sectors: 3, notes: "Circuito ficticio para la demo." } });
    const circuit2 = await prisma.circuit.create({ data: { userId: uid, name: "Kartódromo Demo Sur", sectors: 2 } });
    // Generador determinista de vueltas (pseudoaleatorio con semilla)
    let seed = 42;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
    const mkLaps = (n: number, base: number, trend: number) =>
      Array.from({ length: n }, (_, i) => {
        const out = i === 0 || i === n - 1;
        const t = Math.round(base - trend * Math.min(i, 5) + rnd() * 900 + (out ? 6000 : 0));
        const s1 = Math.round(t * 0.315 + rnd() * 120), s2 = Math.round(t * 0.348 + rnd() * 120);
        return { lapNumber: i + 1, timeMs: t, sectorsMs: [s1, s2, t - s1 - s2], valid: !out };
      });
    const days = [
      { date: "2026-03-14", amb: 14, track: 19, weather: "NUBLADO", setup: s1, base: 108200 },
      { date: "2026-04-18", amb: 19, track: 27, weather: "SOLEADO", setup: s2, base: 106900 },
      { date: "2026-05-23", amb: 24, track: 38, weather: "SOLEADO", setup: s3, base: 106300 },
      { date: "2026-06-20", amb: 29, track: 47, weather: "CALOR_EXTREMO", setup: s3, base: 106700 },
    ] as const;
    for (const d of days) {
      const td = await prisma.trackday.create({ data: { userId: uid, circuitId: circuit.id, motorcycleId: moto.id, date: new Date(`${d.date}T08:00:00Z`), organizer: "Organizador de ejemplo", ambientTempC: d.amb, trackTempC: d.track, weather: d.weather, trackCondition: "SECA", notes: "Jornada de ejemplo generada para la demostración." } });
      for (let n = 1; n <= 4; n++) {
        const rs = await prisma.ridingSession.create({ data: { userId: uid, trackdayId: td.id, number: n, name: `Tanda ${n}`, startTime: `${9 + n}:${n % 2 ? "00" : "30"}`, setupId: n >= 3 && d.setup === s1 ? s2.id : d.setup.id, frontTireId: tf.id, rearTireId: tr.id, frontPressureCold: 2.0, rearPressureCold: n > 2 ? 1.45 : 1.5, frontPressureHot: 2.2, rearPressureHot: 1.75, trackTempC: d.track + n, ambientTempC: d.amb, weather: d.weather, trackCondition: "SECA", notes: n === 1 ? "Tanda de toma de contacto." : null } });
        await prisma.lap.createMany({ data: mkLaps(8, d.base - n * 250, 180).map((l) => ({ ...l, userId: uid, sessionId: rs.id })) });
      }
    }
    const kd = await prisma.trackday.create({ data: { userId: uid, circuitId: circuit2.id, motorcycleId: pit.id, date: new Date("2026-07-11T08:00:00Z"), ambientTempC: 31, weather: "SOLEADO" } });
    const ks = await prisma.ridingSession.create({ data: { userId: uid, trackdayId: kd.id, number: 1 } });
    await prisma.lap.createMany({ data: mkLaps(10, 52300, 90).map((l) => ({ ...l, sectorsMs: [], userId: uid, sessionId: ks.id })) });
    console.log(`✔ Cuenta demo: ${email}`);
  }
}

main().finally(() => prisma.$disconnect());
