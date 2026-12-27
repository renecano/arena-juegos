// Catálogo de desbloqueos: compartido entre cliente y servidor.
export interface Ejercito {
  id: string, nombre: string, desc: string, precio: number, nivel: number
  metal: number, metal2: number, borde: number, tela: number, tela2: number, oro: number, brillo: number, ojos: number, barba: number, peloReina: number, caballo: number, crin: number, estola: number
}
export const EJERCITOS: Ejercito[] = [
  { id: 'reino', nombre: 'Reino de Plata', desc: 'Acero pulido y azul real', precio: 0, nivel: 1, metal: 0xc9d1da, metal2: 0xe6e9ee, borde: 0x8d99a8, tela: 0x16429c, tela2: 0xe8e2d2, oro: 0xe0ab45, brillo: 0x5fc4ff, ojos: 0x101418, barba: 0x6b4a2c, peloReina: 0xd9ac5c, caballo: 0xd8d2c8, crin: 0xf3efe6, estola: 0xe0ab45 },
  { id: 'sombra', nombre: 'Legión Carmesí', desc: 'Hierro negro y sangre', precio: 0, nivel: 1, metal: 0x3c3e46, metal2: 0x50505a, borde: 0x8a2a22, tela: 0x8c0f14, tela2: 0x1b1a1e, oro: 0xb8792c, brillo: 0xff4a1c, ojos: 0xff3010, barba: 0x1a1615, peloReina: 0x17110f, caballo: 0x241b18, crin: 0x0c0a0a, estola: 0xb8792c },
  { id: 'jade', nombre: 'Guardia de Jade', desc: 'Bronce antiguo y verde bosque', precio: 600, nivel: 3, metal: 0xb08a52, metal2: 0xcfa766, borde: 0x5d7a4a, tela: 0x0f5b3c, tela2: 0xdcd3a8, oro: 0xf0cf72, brillo: 0x5cff9d, ojos: 0x0c1a10, barba: 0x8a8378, peloReina: 0x7a2f16, caballo: 0x6b4226, crin: 0x2b1a10, estola: 0xf0cf72 },
  { id: 'hielo', nombre: 'Corte del Invierno', desc: 'Plata helada y luz boreal', precio: 1200, nivel: 6, metal: 0xb7d3e6, metal2: 0xe4f4ff, borde: 0x6fa9d0, tela: 0x5fa8d6, tela2: 0xf5fbff, oro: 0xcfe4f2, brillo: 0x7df0ff, ojos: 0x55e0ff, barba: 0xe8eef2, peloReina: 0xeef4f8, caballo: 0xe9eef2, crin: 0xb7d9ee, estola: 0x8fd0f0 },
  { id: 'infernal', nombre: 'Horda Infernal', desc: 'Obsidiana, brasas y ceniza', precio: 2000, nivel: 10, metal: 0x2a2224, metal2: 0x3a2a28, borde: 0xd0501a, tela: 0x2a0c08, tela2: 0xc4481a, oro: 0xe8722c, brillo: 0xff7a14, ojos: 0xff8a1c, barba: 0xb8380f, peloReina: 0xc43c10, caballo: 0x120d0d, crin: 0xd84a12, estola: 0xff7a14 },
  { id: 'solar', nombre: 'Imperio Solar', desc: 'Oro macizo y púrpura imperial', precio: 3500, nivel: 15, metal: 0xe6b04a, metal2: 0xf6cf76, borde: 0x7a2fa0, tela: 0x4c1a78, tela2: 0xf4ead2, oro: 0xffd76a, brillo: 0xffd04a, ojos: 0x2a1040, barba: 0x3a2618, peloReina: 0x2b1a12, caballo: 0xefe6d2, crin: 0xe0b45c, estola: 0xffd76a },
]

export type JuegoId = 'ajedrez' | 'carreras' | 'cultura' | 'abismo' | 'bomba' | 'royale' | 'tropezon' | 'golf' | 'garabato' | 'brasa' | 'cartas'
export interface JuegoInfo { id: JuegoId, nombre: string, lema: string, desc: string, min: number, max: number, color: string, color2: string }
export const JUEGOS: Record<JuegoId, JuegoInfo> = {
  ajedrez: { id: 'ajedrez', nombre: 'Campo de Reyes', lema: 'Ajedrez en el campo de batalla', desc: 'Dieciséis guerreros de carne y acero por bando. Cada captura es un duelo y suma al marcador.', min: 2, max: 2, color: '#e8b04a', color2: '#7a2314' },
  carreras: { id: 'carreras', nombre: 'Rueda Suelta', lema: 'Carreras con personajes y poderes', desc: 'Derrapa, carga el turbo y suelta el poder de tu piloto en el peor momento para los demás.', min: 1, max: 6, color: '#ff5d3b', color2: '#ffb52e' },
  royale: { id: 'royale', nombre: 'Isla Brava', lema: 'Battle royale: 16 caen, uno sale', desc: 'Elige dónde aterrizar, abre cofres, junta armas y no dejes que te alcance la tormenta. Cada personaje trae su poder.', min: 1, max: 16, color: '#4be08a', color2: '#0f5f7d' },
  cartas: { id: 'cartas', nombre: 'Baraja Viva', lema: 'Cartas que se salen de la tarjeta', desc: 'Duelo de cartas en un tronco del bosque. Pones la tarjeta, el personaje salta de ella y pelea con su propio movimiento. Son 28, cada uno con su poder.', min: 2, max: 2, color: '#ffc91f', color2: '#7a35e8' },
  brasa: { id: 'brasa', nombre: 'Última Brasa', lema: 'Sobrevive tres noches de helada', desc: 'Doce viajeros en un valle helado y una brasa cada quien. Junta leña, fabrica lo tuyo, prende fogatas y cuídate de los demás, del hambre y de los tiznados.', min: 1, max: 12, color: '#ff9a3c', color2: '#1c2f6b' },
  tropezon: { id: 'tropezon', nombre: 'Tropezón', lema: 'Carrera de obstáculos a empujones', desc: 'Corre, brinca y échate clavados entre martillos, troncos y pisos que se caen. Tres rondas, y la última vale doble.', min: 1, max: 12, color: '#ff7ac6', color2: '#5a2bd6' },
  golf: { id: 'golf', nombre: 'Sartenazo', lema: 'Minigolf a golpe de sartén', desc: 'Nueve hoyos con molinos, rampas y tuberías. Todos tiran a la vez: junta estrellas y métela en menos golpes.', min: 1, max: 8, color: '#9be22d', color2: '#0f6b4f' },
  garabato: { id: 'garabato', nombre: 'Garabato', lema: 'Dibuja rápido, adivina primero', desc: 'Uno dibuja y los demás escriben qué es. Los bots también dibujan, y de verdad miran lo que haces.', min: 1, max: 10, color: '#4cc3ff', color2: '#e8485e' },
  cultura: { id: 'cultura', nombre: 'Sabelotodo', lema: 'Cultura general de verdad general', desc: 'Historia, ciencia, IA, finanzas, literatura, geografía y más. Responde rápido y encadena rachas.', min: 1, max: 12, color: '#8b5cff', color2: '#ff4fa0' },
  abismo: { id: 'abismo', nombre: 'Abismo', lema: 'La respuesta más rara gana', desc: 'Siete preguntas abiertas. Lo que todos dicen apenas te moja; lo que nadie recuerda te hunde hasta 10,935 metros, con cofres, criaturas y metas en el camino.', min: 1, max: 12, color: '#1fd0c4', color2: '#0b3d91' },
  bomba: { id: 'bomba', nombre: 'Mecha Corta', lema: 'Palabras contra la bomba', desc: 'Escribe una palabra que contenga la sílaba antes de que explote. El último en pie gana.', min: 1, max: 10, color: '#ffd23f', color2: '#e0334c' },
}
export const ORDEN: JuegoId[] = ['ajedrez', 'cartas', 'brasa', 'tropezon', 'golf', 'garabato', 'royale', 'carreras', 'cultura', 'abismo', 'bomba']

/** Juegos donde sale el personaje de cada quien; en los de `CON_PODER` además cuenta el poder del piloto. */
export const CON_PERSONAJE: JuegoId[] = ['carreras', 'royale', 'brasa', 'tropezon', 'golf'], CON_PODER: JuegoId[] = ['carreras', 'royale', 'brasa']

export interface Piloto { id: string, nombre: string, poder: string, desc: string, modelo: string, precio: number, nivel: number, color: string, vel: number, ace: number, giro: number, peso: number, recarga: number, arma?: string[] }
/** vel, ace, giro y peso van de 1 a 5. */
export const PILOTOS: Piloto[] = [
  { id: 'caballero', nombre: 'Sir Tornillo', poder: 'Escudo', desc: 'Cinco segundos invulnerable; quien te toca sale volando.', modelo: 'kk_knight', precio: 0, nivel: 1, color: '#4f8dff', vel: 3, ace: 3, giro: 3, peso: 4, recarga: 14, arma: [] },
  { id: 'maga', nombre: 'Umbra', poder: 'Portal', desc: 'Te teletransporta 40 metros adelante sobre la pista.', modelo: 'kk_mage', precio: 0, nivel: 1, color: '#a45cff', vel: 3, ace: 2, giro: 5, peso: 2, recarga: 15 },
  { id: 'barbaro', nombre: 'Osgar', poder: 'Terremoto', desc: 'Golpea el suelo y frena a todos los que tengas cerca.', modelo: 'kk_barbarian', precio: 0, nivel: 1, color: '#ff8a3c', vel: 4, ace: 2, giro: 2, peso: 5, recarga: 16 },
  { id: 'picaro', nombre: 'Dagas', poder: 'Turbo doble', desc: 'Dos impulsos seguidos de velocidad máxima.', modelo: 'kk_rogue', precio: 400, nivel: 2, color: '#35c46a', vel: 4, ace: 4, giro: 3, peso: 2, recarga: 15 },
  { id: 'encapuchada', nombre: 'Musgo', poder: 'Aceite', desc: 'Deja tres manchas que hacen trompear a quien las pise.', modelo: 'kk_rogue_hooded', precio: 700, nivel: 4, color: '#1fae7a', vel: 3, ace: 4, giro: 4, peso: 2, recarga: 13 },
  { id: 'huesos', nombre: 'Huesitos', poder: 'Fantasma', desc: 'Seis segundos sin choques ni ataques, y sin perder velocidad fuera de pista.', modelo: 'kk_skeleton_minion', precio: 1000, nivel: 6, color: '#cfd6de', vel: 3, ace: 5, giro: 4, peso: 1, recarga: 15 },
  { id: 'nigromante', nombre: 'Mortem', poder: 'Rayo', desc: 'Un rayo cae sobre el líder de la carrera.', modelo: 'kk_skeleton_mage', precio: 1600, nivel: 9, color: '#38e0d0', vel: 4, ace: 3, giro: 4, peso: 2, recarga: 20 },
  { id: 'vikingo', nombre: 'Hrafn', poder: 'Imán', desc: 'Te engancha al rival de delante y te lanza contra él.', modelo: 'kk_skeleton_warrior', precio: 2400, nivel: 13, color: '#d0364a', vel: 5, ace: 2, giro: 2, peso: 5, recarga: 16 },
]
/** Aspectos: cambian cómo te ves en todos los juegos con personaje, sin tocar el poder del piloto. Los que llevan `logro` no se compran: se ganan. */
export interface Aspecto { id: string, nombre: string, desc: string, rareza: 0 | 1 | 2 | 3, precio: number, nivel: number, color: string, logro?: string }
export const RAREZA_ASPECTO = [{ n: 'Común', c: '#8fa3ad' }, { n: 'Raro', c: '#3aa0ff' }, { n: 'Épico', c: '#b45cff' }, { n: 'Legendario', c: '#ffb52e' }]
export const PROPIO = 'propio'
export const ASPECTOS: Aspecto[] = [
  { id: 's_centella', nombre: 'Centella', desc: 'Luchador de máscara y capa, técnico hasta en el estacionamiento', rareza: 0, precio: 0, nivel: 1, color: '#2f6bff' },
  { id: 's_nopal', nombre: 'Nopalito', desc: 'Espinas por fuera, sombrero por si pega el sol', rareza: 0, precio: 0, nivel: 1, color: '#4cb84a' },
  { id: 's_copito', nombre: 'Copito', desc: 'Muñeco de nieve que no piensa derretirse', rareza: 0, precio: 200, nivel: 1, color: '#8fd4ff' },
  { id: 's_pastora', nombre: 'Lana', desc: 'Pastora de altura con poncho a rayas y gorro de pompones', rareza: 0, precio: 0, nivel: 1, color: '#ff6a8a', logro: 'constante' },
  { id: 's_elote', nombre: 'Don Elote', desc: 'Con todo, por favor', rareza: 0, precio: 300, nivel: 2, color: '#ffc928' },
  { id: 's_ninja', nombre: 'Sigilo', desc: 'Nadie lo ha visto llegar tarde', rareza: 1, precio: 450, nivel: 3, color: '#e0334c' },
  { id: 's_pirata', nombre: 'Barbasal', desc: 'Un ojo, un sombrero y cero brújula', rareza: 1, precio: 500, nivel: 3, color: '#c23a2e' },
  { id: 's_dino', nombre: 'Rexito', desc: 'Pijama de dinosaurio, actitud de dinosaurio', rareza: 1, precio: 0, nivel: 1, color: '#6cc93a', logro: 'tropiezo' },
  { id: 's_ajolote', nombre: 'Axo', desc: 'Ajolote de Xochimilco, siempre sonriendo', rareza: 1, precio: 650, nivel: 4, color: '#ff8fc0' },
  { id: 's_fogon', nombre: 'Fogón', desc: 'Fogonero de casco de cobre y delantal de cuero', rareza: 1, precio: 700, nivel: 5, color: '#e07a34' },
  { id: 's_robot', nombre: 'Tuerka 3000', desc: 'Armado con piezas de tres lavadoras', rareza: 1, precio: 800, nivel: 6, color: '#ff8a2a' },
  { id: 's_zorro', nombre: 'Kitso', desc: 'Zorro de cola enorme y pañuelo al cuello', rareza: 2, precio: 1000, nivel: 7, color: '#ff7a2f' },
  { id: 's_buzo', nombre: 'Escafandra', desc: 'Cobre, tornillos y luz de las profundidades', rareza: 2, precio: 0, nivel: 1, color: '#e0a04a', logro: 'fondo' },
  { id: 's_faro', nombre: 'Farolero', desc: 'Abrigo largo, chistera y una linterna que no se apaga', rareza: 2, precio: 1200, nivel: 8, color: '#ffd05a' },
  { id: 's_catrina', nombre: 'Doña Flor', desc: 'Calavera elegante con corona de cempasúchil', rareza: 2, precio: 1400, nivel: 9, color: '#ff8a1c' },
  { id: 's_astro', nombre: 'Comandante Nube', desc: 'Traje espacial con tanques y casco de cristal', rareza: 2, precio: 1600, nivel: 10, color: '#6fd0ff' },
  { id: 's_faraon', nombre: 'Tut', desc: 'Tres mil años y ni una arruga', rareza: 2, precio: 1800, nivel: 11, color: '#f2b632' },
  { id: 's_samurai', nombre: 'Kabuto', desc: 'Armadura lacada y luna dorada en el casco', rareza: 3, precio: 2500, nivel: 13, color: '#d0243a' },
  { id: 's_alebrije', nombre: 'Alebrije', desc: 'Cuernos, alas y todos los colores del mercado', rareza: 3, precio: 3200, nivel: 15, color: '#ff4fa0' },
  { id: 's_dragon', nombre: 'Obsidiana', desc: 'Dragón de piedra negra con lava por dentro', rareza: 3, precio: 4500, nivel: 18, color: '#ff5a1c' },
]
export interface Cosmetico { id: string, nombre: string, precio: number, nivel: number, valor: string, /** No se compra: cómo se gana en una temporada. */ temporada?: string }
export const KARTS: Cosmetico[] = [
  { id: 'k_rojo', nombre: 'Rojo carrera', precio: 0, nivel: 1, valor: '#e0322b' }, { id: 'k_azul', nombre: 'Azul cobalto', precio: 0, nivel: 1, valor: '#2563eb' },
  { id: 'k_lima', nombre: 'Lima ácido', precio: 150, nivel: 1, valor: '#9be22d' }, { id: 'k_rosa', nombre: 'Rosa chicle', precio: 150, nivel: 2, valor: '#ff4fa0' },
  { id: 'k_negro', nombre: 'Negro mate', precio: 350, nivel: 4, valor: '#16181d' }, { id: 'k_cobre', nombre: 'Cobre', precio: 600, nivel: 7, valor: '#c8743a' }, { id: 'k_oro', nombre: 'Oro líquido', precio: 1800, nivel: 12, valor: '#ffc93c' },
]
export const AVATARES: Cosmetico[] = ['🦊:Zorro:0:1', '🐸:Rana:0:1', '🐙:Pulpo:0:1', '🦉:Búho:0:1', '🐼:Panda:0:1', '🦖:Dino:100:1', '🦁:León:150:2', '🐺:Lobo:200:3', '🦈:Tiburón:250:4', '🦄:Unicornio:300:5', '🤖:Robot:350:6', '👻:Fantasma:400:7', '🥷:Ninja:500:8', '👽:Alien:600:9', '🐲:Dragón:900:11', '👑:Corona:2000:16'].map(x => { const [v, nombre, p, n] = x.split(':'); return { id: 'a_' + nombre.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), nombre, precio: +p, nivel: +n, valor: v } })
export const MARCOS: Cosmetico[] = [
  { id: 'm_liso', nombre: 'Liso', precio: 0, nivel: 1, valor: '#5b6275' }, { id: 'm_mar', nombre: 'Marea', precio: 200, nivel: 2, valor: 'conic-gradient(#1fd0c4,#2563eb,#1fd0c4)' },
  { id: 'm_fuego', nombre: 'Brasa', precio: 500, nivel: 5, valor: 'conic-gradient(#ff5d3b,#ffd23f,#e0334c,#ff5d3b)' }, { id: 'm_aurora', nombre: 'Aurora', precio: 900, nivel: 8, valor: 'conic-gradient(#8b5cff,#1fd0c4,#9be22d,#ff4fa0,#8b5cff)' },
  { id: 'm_real', nombre: 'Realeza', precio: 1800, nivel: 14, valor: 'conic-gradient(#ffd76a,#7a5a12,#fff0b8,#b8872a,#ffd76a)' },
  ...([['plata', 'Plata de temporada', '#eef3f8,#7d8a9c,#ffffff,#5f6c7e,#eef3f8'], ['oro', 'Oro de temporada', '#ffe27a,#b87a12,#fff6cf,#ff9d1f,#ffe27a'], ['platino', 'Platino de temporada', '#a8f5e4,#1c7f7a,#f2fffb,#3cc9b4,#a8f5e4'], ['diamante', 'Diamante de temporada', '#9fe0ff,#2b62e8,#ffffff,#5a8bff,#9fe0ff'], ['maestro', 'Maestro de temporada', '#e3a4ff,#7a24c8,#ffd9ff,#a23cf0,#e3a4ff'], ['leyenda', 'Leyenda de temporada', '#ff9a7a,#d01b4a,#ffe08a,#ff3d5a,#ff9a7a'], ['podio', 'Podio del mes', '#ffd23f,#ff4fa0,#8b5cff,#1fd0c4,#9be22d,#ffd23f']] as const).map(([k, nombre, c]) => ({ id: 'm_t_' + k, nombre, precio: 0, nivel: 1, valor: `conic-gradient(${c})`, temporada: k === 'podio' ? 'Queda entre los 3 mejores del mes' : `Cierra un mes en ${k[0].toUpperCase() + k.slice(1)} o más` })),
]
export const REACCIONES: Cosmetico[] = ['😂:Risa:0:1', '😮:Asombro:0:1', '👏:Aplauso:0:1', '😭:Llanto:0:1', '🔥:Fuego:0:1', '😎:Tranqui:0:1', '💀:Calavera:100:2', '🤯:Explota:150:3', '🤡:Payaso:200:4', '🫡:Saludo:200:4', '🐢:Tortuga:250:5', '🧠:Cerebro:250:5', '🥶:Hielo:300:7', '🌶️:Picante:300:8', '🏆:Trofeo:600:10'].map(x => { const [v, nombre, p, n] = x.split(':'); return { id: 'r_' + nombre.toLowerCase(), nombre, precio: +p, nivel: +n, valor: v } })

export interface Articulo { id: string, nombre: string, precio: number, nivel: number, tipo: string, logro?: string, temporada?: string }
export const CATALOGO = new Map<string, Articulo>(
  ([['ejercito', EJERCITOS], ['piloto', PILOTOS], ['kart', KARTS], ['avatar', AVATARES], ['marco', MARCOS], ['reaccion', REACCIONES], ['aspecto', [{ id: PROPIO, nombre: 'Original', precio: 0, nivel: 1 }, ...ASPECTOS]]] as [string, (Omit<Articulo, 'tipo'>)[]][]).flatMap(([tipo, l]) => l.map(i => [i.id, { id: i.id, nombre: i.nombre, precio: i.precio, nivel: i.nivel, tipo, logro: i.logro, temporada: i.temporada }] as const)))
export const GRATIS = [...CATALOGO.values()].filter(i => !i.precio && !i.logro && !i.temporada).map(i => i.id)
/** Si alguien ya tiene un artículo: gratis, comprado o ganado con un logro. */
export const esSuyo = (p: { items: string[], logros: string[] }, id: string) => { const l = CATALOGO.get(id)?.logro; return GRATIS.includes(id) || p.items.includes(id) || !!l && p.logros.includes(l) }
