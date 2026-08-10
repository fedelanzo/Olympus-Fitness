/**
 * Prepara las etapas del guerrero para fondo oscuro.
 *
 *  modo "tinta"  (1-5): el dibujo es negro sobre blanco. Se invierte la
 *                       luminancia: el cuerpo pasa a oro macizo y las líneas
 *                       interiores quedan caladas, igual que el logo.
 *  modo "neon"   (6):   ya es dorado sobre negro. Sólo se saca el fondo,
 *                       conservando el color original.
 */
const path = require("path");
const sharp = require(path.resolve(process.cwd(), "node_modules/sharp"));

const ORO = [212, 175, 55];
const DIR = "public/brand/progreso";

const TAREAS = [
  { entrada: "1.png", modo: "tinta" },
  { entrada: "2.webp", modo: "tinta" },
  { entrada: "3.webp", modo: "tinta" },
  { entrada: "4.webp", modo: "tinta" },
  { entrada: "5.webp", modo: "tinta" },
  { entrada: "6.webp", modo: "neon" },
];

const luminancia = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const acotar = (n) => Math.max(0, Math.min(255, Math.round(n)));

(async () => {
  for (const [i, t] of TAREAS.entries()) {
    const origen = path.join(DIR, t.entrada);
    const destino = path.join(DIR, `etapa-${i + 1}.png`);

    const { data, info } = await sharp(origen)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    let opacos = 0;

    for (let p = 0; p < data.length; p += 4) {
      const L = luminancia(data[p], data[p + 1], data[p + 2]);

      if (t.modo === "tinta") {
        // El fondo ya viene transparente: se respeta el alfa y sólo se
        // invierte el color, para que el cuerpo (negro) pase a oro y las
        // líneas interiores (blancas) queden talladas en oscuro.
        const a = data[p + 3];
        if (a > 8) {
          const k = (255 - L) / 255;
          data[p] = acotar(ORO[0] * k);
          data[p + 1] = acotar(ORO[1] * k);
          data[p + 2] = acotar(ORO[2] * k);
          opacos++;
        }
      } else {
        // Claro = trazo dorado; negro = fondo.
        const a = acotar(L * 1.5);
        data[p + 3] = a;
        if (a > 8) opacos++;
      }
    }

    await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png({ compressionLevel: 9 })
      .toFile(destino);

    const meta = await sharp(destino).metadata();
    const kb = (require("fs").statSync(destino).size / 1024).toFixed(0);
    console.log(
      `etapa-${i + 1}.png  ←  ${t.entrada.padEnd(8)} [${t.modo}]  ${meta.width}x${meta.height}  ${kb}KB  ${((opacos / (info.width * info.height)) * 100).toFixed(1)}% visible`,
    );
  }
})();
