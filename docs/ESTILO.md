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
