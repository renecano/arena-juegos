# Estilo de Zafarrancho

Referencia de René (2026-12-26): capturas de migory.com. Es referencia de estilo y calidad; personajes y escenas son propios.

- **Formas:** figuras de juguete, redondas y gorditas. Nada de facetas ni bordes afilados; todo canto lleva bisel.
- **Materiales:** se reconoce de qué está hecho cada objeto: vinil, piel con pliegues, musgo, corteza, madera con veta, piedra porosa, metal que refleja. Relieve siempre, color plano nunca.
- **Caras:** caricatura antigua. Ojos ovalados negros con brillo, bocas grandes con dientes, guantes blancos o amarillos. También los objetos tienen cara.
- **Color:** muy vivo. Pasto `#6fae1f` a `#a6d63a`, agua `#1f7fe0`, rojo hongo `#f0452a`, amarillo guante `#ffc91f`, crema `#fff3d6`, morado `#7a35e8`.
- **Personajes:** se modelan por código en `tools/personajes` (`npm run personajes [id…]`) y salen en dos calidades, `pj_<id>.glb` y `pj_<id>_a.glb`. Materiales comunes en `src/three/acabado.ts`; vitrina de remolinos en `src/three/remolino.ts`.
- **Luz:** sol cálido (`#ffe2b0`) alto y de lado, cielo azul claro de relleno (`#bfe4ff`), sombras suaves con contacto. Sin contorno de tinta.
- **Momentos épicos** (portadas de rareza, victorias): fondo oscuro con remolinos de luz del color del personaje, piso con reflejo, armadura dorada.
- **Interfaz:** sigue oscura con acentos amarillos; el color lo ponen los juegos.

## Cómo se logra
- **Imágenes** (fondos, portadas, criaturas): se generan con Blender desde Python (`pip install bpy`, gratis) y se guardan en `public/arte` como webp. Los scripts viven en `tools/render/`.
- **Tiempo real:** `src/three/acabado.ts` para materiales; `crearEscena` con `trazo: false`.

## Imágenes hechas en Blender
`pip install bpy` y luego, desde la raíz: `python3 tools/render/objetos.py` y `foro.py` (Sabelotodo), `mar.py` y `mar_piezas.py` (Abismo), `feria.py` (Mecha Corta). Con `40 /tmp/prueba` sale un borrador rápido, y se puede nombrar una sola pieza. Lo que sale en blanco se tiñe en el juego (`src/games/abismo-arte.ts`, `cultura-arte.ts`).

## Nitidez
`src/three/escena.ts` suelta efectos antes que resolución cuando el equipo va lento, y nunca baja de la resolución de la pantalla. Los juegos por turnos llevan `calma: true`.

## Celulares
En pantallas táctiles la calidad es `media`: misma escena, sin las pasadas extra de brillo y suavizado, con sombras un cuadro sí y uno no. Arranca a 1.5 pixeles por punto y sube a 2 si el equipo puede.
- Todo lo que se repite mucho y no se mueve va en `enParcelas` (`src/three/parcelas.ts`), que solo dibuja lo que se ve; con `lejos` usa una versión sencilla a distancia.
- Figuras con mucho detalle pasan por `enCelular`, que quita lo que no alcanza a verse. En computadora no cambia nada.
- Meta: menos de 1.1 millones de triángulos por cuadro. Se mide con `node dev/celular.mjs [juegos]` (necesita `npm run dev`).
- Al terminar una partida, la gente dice con un toque cómo se movió (`src/salud.ts`). Los reportes se leen en `/api/ws?celulares`.
