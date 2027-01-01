# Zafarrancho

Browser game platform, to play alone or online, with levels, leagues, a collection, missions, rankings, reactions and a live audience. The interface is in Spanish. **Play: [zafarrancho.vercel.app](https://zafarrancho.vercel.app)**

| Game | What it is |
| --- | --- |
| **Campo de Reyes** | 3D chess on a battlefield: each piece is a warrior and each capture is a duel. With score, clock and a 3-level opponent. |
| **Baraja Viva** | Card duel for 2: you place the card, its character comes out in 3D and fights with its own move. 28 cards, 4 decks and 3-level bots. |
| **Tropezón** | 3D obstacle race for 12: spinning bars, fake doors, logs and falling tiles. 1 to 5 rounds; the last one counts double. |
| **Sartenazo** | Minigolf with a frying pan over 9 holes. Everyone shoots at once, with stars to collect and a scorecard. |
| **Garabato** | One draws and the rest guess. Bots draw too, and they really look at what you draw. |
| **Rueda Suelta** | Kart races on 3 tracks. Eight drivers with their own power, turbo drifts and bots. |
| **Sabelotodo** | General knowledge in 14 topics: AI, finance, technology, literature, history, science and more. |
| **Abismo** | Seven open questions: the rarer the answer, the deeper you sink (down to almost 11,000 m), with zones, chests and a log of finds. There is a daily dive that is the same for everyone. |
| **Isla Brava** | 16-player battle royale on an island with 9 places: choose where to land, open chests, gather weapons and run from the storm. Empty spots are filled with bots. |
| **Última Brasa** | Survival for 12 in a frozen valley: gather wood, craft tools, light campfires and last three nights while the frost shrinks the map. Those who fall can applaud to send gifts. |
| **Mecha Corta** | Type a word with the given syllable before the bomb goes off. |

There are 20 characters to choose from (Collection, Characters section), seen in Isla Brava, Tropezón, Sartenazo and Rueda Suelta. The list is in `ASPECTOS` (`shared/catalog.ts`) and their models in `src/three/aspectos.ts`; `dev/aspectos.html` shows them all and `npm run arte aspectos` redoes their portraits.

## Game night

- A room with `noche` plays several games in a row with the same group. Points by place: 10, 7, 5, 4, 3, 2 and 1; the last game counts double. Rules in `shared/noche.ts`, rounds in `server/salas.ts` (`cierraRonda`, `descanso`), screens in `src/noche.ts`.
- The smallest game on the list sets the room size. `OP_NOCHE` holds the short version of each game: when adding a new one, give it its own.
- Tests: `node dev/noche.mjs` (protocol) and `node dev/noche-ui.mjs` (interface), with `npm run dev`. Cover: `tools/render/noche.py` and `dev/noche-arte.mjs`.

## Friends, invitations and chat

- The friends list lives in each person's signed profile token. People are added with a link or from their spot in a room.
- Presence, invitations and private messages go through `server/amigos.ts`. Between server copies they travel through `server/kv.ts`: Redis if available, otherwise Vercel's Runtime Cache (free up to 1 million reads and 200 thousand writes a month; it may forget things). Messages are stored only in each person's browser.
- Tests: `npm run servidor && node dev/amigos.mjs` (two server copies) and `node dev/amigos-ui.mjs` (interface, with `npm run dev`).

## Daily challenge and seasons

- Rules in `shared/reto.ts`, scoring and rewards in `server/reto.ts`, screens in `src/reto.ts`.
- The challenge rotates between Sabelotodo, Sartenazo, Rueda Suelta, Mecha Corta and Tropezón. Randomness comes from the date (`dado(op)` in `server/tipos.ts`), so it is the same for everyone. The first finished attempt counts; if it gets cut off, there is one more.
- A season lasts one month (Mexico City time). There is no scheduled job: the prize is delivered the first time the person enters in the new month. It pays for the highest league of the month with 10 finished games; podium extras are only given if the ranking is persistent (`fijo`).
- Tests: `npm run servidor && node dev/reto.mjs`.

## Accounts and saving

- `server/cuentas.ts`: username and password, no email. The password is hashed with scrypt and there is a recovery code shown once. Changing the password signs out the other devices.
- `server/almacen.ts`: profiles and rankings. If two devices save at once, `server/funde.ts` merges the changes. For a new ranking: `marca(tabla, id, valor, 'max' | 'suma', segundos)` and `top(tabla, id)`.
- `server/base.ts`: the connection. Free Neon gives about 100 compute hours a month and sleeps after 5 minutes without use: never poll it on a timer.
- Tests: `BASE=postgres://… node dev/cuentas.mjs` (empties that database; never the live one) and `node dev/cuentas-ui.mjs` with `npm run dev`.

## Development

```bash
npm install
npm run dev        # room server on :8787 and Vite on :5173
npm run tipos      # checks TypeScript
npm run servidor   # bundles server/ into api/_servidor.cjs (that file must be committed)
npm run arte       # regenerates covers and portraits (with Vite and the server running)
```

- `src/`: interface and games (Vite, TypeScript, three.js).
- `server/`: rooms and rules. The server is the authority on everything except each kart's physics and the chess bots' moves.
- `shared/`: catalog, levels, leagues, achievements and topics.
- `tools/royale.mjs`: builds the Isla Brava models from the KayKit packs.
- `api/ws.js`: the only Vercel function, a WebSocket server.

## Environment variables

- `SECRETO_FICHA`: signs the progress stored in the browser. Required in production; if it changes, old accounts stop being valid.
- `DATABASE_URL` or `POSTGRES_URL`: Postgres with accounts, progress and rankings (live: free Neon, connected from Vercel). Tables create themselves. Without it the games still work, with progress in the browser token and rankings in memory.
- `REDIS_URL` or `KV_URL`: optional. It only links the server copies (rooms and presence); it does not store progress.

## Credits

Garabato uses drawings and a network trained with [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset), by Google, under CC BY 4.0 (simplified and reduced). Rebuild it with `tools/garabatos.py` and `tools/garabatos_red.py`.

Models and animations: Quaternius (Universal Base Characters, Universal Animation Library, horse and towers) and KayKit by Kay Lousberg (Adventurers, Skeletons, Dungeon Remastered, Halloween Bits, Medieval Hexagon), all CC0. Lighting: Poly Haven via `@pmndrs/assets`, CC0. Dictionary: `an-array-of-spanish-words`, MIT. Typefaces: Dela Gothic One and Bricolage Grotesque, OFL. Sounds are synthesized in the browser.
