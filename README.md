# Zafarrancho

Plataforma de juegos en el navegador, para una persona o en línea, con niveles, ligas, colección, misiones, rankings, reacciones y público en vivo.

| Juego | De qué va |
| --- | --- |
| **Campo de Reyes** | Ajedrez 3D en un campo de batalla: cada pieza es un guerrero y cada captura, un duelo. Con marcador, reloj y rival de 3 niveles. |
| **Baraja Viva** | Duelo de cartas para 2: pones la tarjeta, el personaje sale de ella en 3D y pelea con su propio movimiento. 28 cartas, 4 barajas y bots de 3 niveles. |
| **Tropezón** | Carrera de obstáculos en 3D para 12: barras giratorias, puertas falsas, troncos y losetas que se caen. De 1 a 5 rondas; la última vale doble. |
| **Sartenazo** | Minigolf a sartenazos en 9 hoyos. Todos tiran a la vez, con estrellas por juntar y tarjeta de golpes. |
| **Garabato** | Uno dibuja y los demás adivinan. Los bots dibujan y también miran de verdad lo que haces. |
| **Rueda Suelta** | Carreras de karts en 3 circuitos. Ocho pilotos con poder propio, derrapes con turbo y bots. |
| **Sabelotodo** | Cultura general en 14 temas: IA, finanzas, tecnología, literatura, historia, ciencia y más. |
| **Abismo** | Siete preguntas abiertas: mientras más rara la respuesta, más te hundes (hasta casi 11,000 m), con zonas, cofres y una bitácora de hallazgos. Hay una inmersión diaria igual para todos. |
| **Isla Brava** | Battle royale de 16 en una isla con 9 lugares: eliges dónde caer, abres cofres, juntas armas y huyes de la tormenta. Los lugares vacíos se llenan con bots. |
| **Última Brasa** | Supervivencia para 12 en un valle helado: juntas leña, fabricas herramientas, prendes fogatas y aguantas tres noches mientras la helada encoge el mapa. Quien cae puede aplaudir para mandar regalos. |
| **Mecha Corta** | Escribe una palabra con la sílaba antes de que explote la bomba. |

Hay 20 personajes para elegir (Colección, sección Personajes) que se ven en Isla Brava, Tropezón, Sartenazo y Rueda Suelta. La lista está en `ASPECTOS` (`shared/catalog.ts`) y sus modelos en `src/three/aspectos.ts`; `dev/aspectos.html` los enseña todos y `npm run arte aspectos` rehace sus retratos.

## Noche de juegos

- Una sala con `noche` juega varios juegos seguidos con el mismo grupo. Puntos por lugar: 10, 7, 5, 4, 3, 2 y 1; el último juego vale doble. Reglas en `shared/noche.ts`, rondas en `server/salas.ts` (`cierraRonda`, `descanso`), pantallas en `src/noche.ts`.
- El cupo lo pone el juego más chico de la lista. `OP_NOCHE` trae la versión corta de cada juego: al agregar uno nuevo, ponle la suya.
- Pruebas: `node dev/noche.mjs` (protocolo) y `node dev/noche-ui.mjs` (interfaz), con `npm run dev`. Portada: `tools/render/noche.py` y `dev/noche-arte.mjs`.

## Amigos, invitaciones y chat

- La lista de amigos vive en la ficha firmada de cada quien. Se agrega gente con un enlace o desde su lugar en una sala.
- Presencia, invitaciones y mensajes privados pasan por `server/amigos.ts`. Entre copias del servidor viajan por `server/kv.ts`: Redis si hay, y si no, el Runtime Cache de Vercel (gratis hasta 1 millón de lecturas y 200 mil escrituras al mes; puede olvidar cosas). Los mensajes se guardan solo en el navegador de cada persona.
- Pruebas: `npm run servidor && node dev/amigos.mjs` (dos copias del servidor) y `node dev/amigos-ui.mjs` (interfaz, con `npm run dev`).

## Reto del día y temporadas

- Reglas en `shared/reto.ts`, lo que se anota y se paga en `server/reto.ts`, pantallas en `src/reto.ts`.
- El reto rota entre Sabelotodo, Sartenazo, Rueda Suelta, Mecha Corta y Tropezón. El azar sale de la fecha (`dado(op)` en `server/tipos.ts`), así que es igual para todos. Cuenta el primer intento terminado; si se corta, hay uno más.
- La temporada dura un mes (hora de Ciudad de México). No hay tarea programada: el premio se entrega la primera vez que la persona entra en el mes nuevo. Paga por la liga más alta del mes con 10 partidas terminadas; los extras del podio solo se dan si el ranking es persistente (`fijo`).
- Pruebas: `npm run servidor && node dev/reto.mjs`.

## Cuentas y guardado

- `server/cuentas.ts`: usuario y contraseña, sin correo. La contraseña se guarda cifrada con scrypt y hay un código de recuperación que se enseña una vez. Al cambiarla, los demás equipos quedan fuera.
- `server/almacen.ts`: perfiles y rankings. Si dos equipos guardan a la vez, `server/funde.ts` une los cambios. Para un ranking nuevo: `marca(tabla, id, valor, 'max' | 'suma', segundos)` y `top(tabla, id)`.
- `server/base.ts`: la conexión. Neon gratis da unas 100 horas de cómputo al mes y se duerme a los 5 minutos sin uso: nunca se consulta con reloj.
- Pruebas: `BASE=postgres://… node dev/cuentas.mjs` (vacía esa base; nunca la de vivo) y `node dev/cuentas-ui.mjs` con `npm run dev`.

## Desarrollo

```bash
npm install
npm run dev        # servidor de salas en :8787 y Vite en :5173
npm run tipos      # revisa TypeScript
npm run servidor   # empaqueta server/ en api/_servidor.cjs (hay que subir ese archivo)
npm run arte       # vuelve a generar portadas y retratos (con Vite y el servidor encendidos)
```

- `src/`: interfaz y juegos (Vite, TypeScript, three.js).
- `server/`: salas y reglas. El servidor manda en todo salvo la física de cada kart y las jugadas de los bots de ajedrez.
- `shared/`: catálogo, niveles, ligas, logros y temas.
- `tools/royale.mjs`: arma los modelos de Isla Brava a partir de los paquetes de KayKit.
- `api/ws.js`: la única función de Vercel, un servidor WebSocket.

## Variables de entorno

- `SECRETO_FICHA`: firma el progreso que se guarda en el navegador. Obligatoria en producción; si cambia, las cuentas viejas dejan de valer.
- `DATABASE_URL` o `POSTGRES_URL`: Postgres con las cuentas, el progreso y los rankings (en vivo, Neon gratis, conectada desde Vercel). Las tablas se crean solas. Sin ella se juega igual, con el progreso en la ficha del navegador y los rankings en memoria.
- `REDIS_URL` o `KV_URL`: opcional. Solo une las copias del servidor (salas y presencia); no guarda progreso.

## Créditos

Garabato usa dibujos y una red entrenada con [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset), de Google, con licencia CC BY 4.0 (simplificados y reducidos). Se rehace con `tools/garabatos.py` y `tools/garabatos_red.py`.

Modelos y animaciones: Quaternius (Universal Base Characters, Universal Animation Library, caballo y torres) y KayKit de Kay Lousberg (Adventurers, Skeletons, Dungeon Remastered, Halloween Bits, Medieval Hexagon), todos CC0. Iluminación: Poly Haven vía `@pmndrs/assets`, CC0. Diccionario: `an-array-of-spanish-words`, MIT. Tipografías: Dela Gothic One y Bricolage Grotesque, OFL. Los sonidos se sintetizan en el navegador.
