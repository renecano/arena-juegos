// Arma los modelos CC0 de KayKit para Isla Brava.  Uso: node tools/royale.mjs <carpeta con los repos de KayKit>
import { NodeIO, Document } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { mergeDocuments, flatten, join, prune, dedup, textureCompress, resample, meshopt, unpartition, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
await MeshoptEncoder.ready; await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const idx = new Map(), rec = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== '.git') rec(p) } else { const m = e.name.match(/^(.*?)(\.gltf)?\.(glb|gltf)$/); if (m && !idx.has(m[1])) idx.set(m[1], p) } } }
rec(process.argv[2])
const fin = async (d, name, size) => {
  await d.transform(resample(), dedup(), prune({ keepLeaves: true }), unpartition(), ...(size ? [textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality: 86 })] : []), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  await io.write('public/m/' + name, d); console.log(name, fs.statSync('public/m/' + name).size)
}
// --- Mundo: un nodo por objeto, todos comparten las paletas
const L = `crossbow_1handed crossbow_2handed staff sword_2handed_color axe_2handed smokebomb arrow
chest_gold chest barrel_large box_large crates_stacked wall wall_broken wall_corner wall_doorway wall_half wall_cracked pillar_decorated rubble_large keg_decorated bottle_A_green bottle_B_brown banner_patternA_red torch_lit table_long_decorated_A floor_tile_large column trunk_large_A
tree_pine_orange_large tree_pine_yellow_medium tree_pine_orange_medium tree_dead_large tree_dead_medium pumpkin_orange_jackolantern pumpkin_yellow pumpkin_orange_small gravestone crypt fence arch grave_A grave_B post_lantern shrine_candles coffin_decorated bench skull ribcage
building_home_A_blue building_home_B_red building_home_A_yellow building_tavern_green building_windmill_yellow building_castle_red building_church_blue building_tower_A_blue building_tower_B_red building_market_yellow building_market_red building_blacksmith_red building_well_blue building_mine_yellow building_destroyed building_lumbermill_green tree_single_A tree_single_B rock_single_A rock_single_C rock_single_D rock_single_E tent target crate_A_big crate_B_big barrel mountain_A mountain_B cloud_big cloud_small flag_red flag_blue flag_yellow waterlily_A waterplant_A waterplant_C sack weaponrack wheelbarrow building_grain resource_lumber resource_stone`.split(/\s+/)
const W = new Document(), S = W.createScene('mundo')
for (const n of L) {
  if (!idx.has(n)) { console.log('falta', n); continue }
  const d = await io.read(idx.get(n)); for (const a of d.getRoot().listAnimations()) a.dispose()
  const m = mergeDocuments(W, d), sc = m.get(d.getRoot().listScenes()[0]), g = W.createNode(n)
  for (const h of sc.listChildren()) g.addChild(h); sc.dispose(); S.addChild(g)
}
W.getRoot().listScenes().filter(s => s !== S).forEach(s => s.dispose()); W.getRoot().setDefaultScene(S)
await fin(W, 'ro_mundo.glb', 512)
// --- Animaciones, sin malla
const A = await io.read(idx.get('Skeleton_Minion')), M = { Idle: 'idle', Running_A: 'run', Running_Strafe_Left: 'izq', Running_Strafe_Right: 'der', Walking_Backwards: 'atras', '1H_Ranged_Aiming': 'apunta1', '2H_Ranged_Aiming': 'apunta2', '1H_Ranged_Shoot': 'tiro1', '2H_Ranged_Shoot': 'tiro2', '2H_Ranged_Reload': 'recarga', '1H_Melee_Attack_Slice_Diagonal': 'sarten', Spellcast_Shoot: 'hechizo', Spellcast_Raise: 'poder', Throw: 'lanza', Dodge_Forward: 'rueda', Death_A: 'muere', Death_B: 'muere2', Hit_A: 'dano', Use_Item: 'usa', Interact: 'abre', Cheer: 'cheer', Jump_Idle: 'cae', Jump_Land: 'aterriza' }
for (const a of A.getRoot().listAnimations()) { if (M[a.getName()]) a.setName(M[a.getName()]); else { for (const x of [...a.listChannels(), ...a.listSamplers()]) x.dispose(); a.dispose() } }
for (const n of A.getRoot().listNodes()) { n.setMesh(null); n.setSkin(null) } for (const s of A.getRoot().listSkins()) s.dispose(); for (const m of A.getRoot().listMeshes()) m.dispose()
await fin(A, 'ro_anim.glb', 0)
