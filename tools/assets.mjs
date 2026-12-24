// Prepara los modelos CC0 (Quaternius, KayKit) para la web.  Uso: node tools/assets.mjs <carpeta-assets>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune, dedup, textureCompress, resample, meshopt, unpartition, weld, simplify } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'fs'
const A = process.argv[2], OUT = 'public/m/'
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const done = async (d, name, size = 1024) => {
  await d.transform(resample(), prune(), dedup(), unpartition(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality: 80 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  await io.write(OUT + name, d); console.log(name, fs.statSync(OUT + name).size, d.getRoot().listAnimations().map(a => a.getName()).join(' '))
}
const keepAnims = (d, map) => { for (const a of d.getRoot().listAnimations()) { const n = a.getName().replace(/^.*\|/, ''); if (map[n]) a.setName(map[n]); else { for (const x of [...a.listChannels(), ...a.listSamplers()]) x.dispose(); a.dispose() } } }
// cuerpos
for (const [g, n] of [['Male', 'hombre'], ['Female', 'mujer']]) {
  const d = await io.read(`${A}/src/Superhero_${g}_FullBody.gltf`)
  const r = await sharp(`${A}/src/${g.toLowerCase()}_light.png`).png().toBuffer()
  for (const t of d.getRoot().listTextures()) if (/_Dark/.test(t.getURI() + t.getName())) t.setImage(r).setMimeType('image/png')
  await done(d, n + '.glb')
}
for (const h of ['Hair_Beard', 'Hair_Long', 'Hair_SimpleParted']) await done(await io.read(`${A}/src/${h}.gltf`), h + '.glb', 512)
// animaciones humanoides, sin malla
for (const [f, out, map] of [
  ['UAL1', 'anim1.glb', { Idle_Loop: 'idle', Walk_Loop: 'walk', Jog_Fwd_Loop: 'jog', Sprint_Loop: 'sprint', Death01: 'death', Sword_Attack: 'attack', Sword_Idle: 'swordIdle', Hit_Chest: 'hit', Spell_Simple_Shoot: 'cast', Spell_Simple_Idle_Loop: 'castIdle', Spell_Simple_Enter: 'castEnter', Driving_Loop: 'ride', Dance_Loop: 'dance', Punch_Cross: 'punch' }],
  ['UAL2', 'anim2.glb', { Sword_Heavy_Combo: 'heavy', Sword_Regular_A: 'slashA', Sword_Regular_B: 'slashB', Shield_Dash: 'shieldDash', Idle_Shield_Loop: 'shieldIdle', Hit_Knockback: 'knock', Yes: 'yes', Idle_FoldArms_Loop: 'fold', Chest_Open: 'chest', OverhandThrow: 'throw' }]]) {
  const d = await io.read(`${A}/src/${f}.glb`); keepAnims(d, map)
  for (const n of d.getRoot().listNodes()) { n.setMesh(null); n.setSkin(null) }
  for (const s of d.getRoot().listSkins()) s.dispose(); for (const m of d.getRoot().listMeshes()) m.dispose()
  await done(d, out)
}
for (const h of ['Horse', 'Horse_White']) { const d = await io.read(`${A}/q/${h}.glb`); keepAnims(d, { Idle: 'idle', Idle_2: 'idle2', Gallop: 'gallop', Walk: 'walk', Death: 'death', Attack_Headbutt: 'attack', Attack_Kick: 'kick', Eating: 'eat' }); await done(d, h.toLowerCase() + '.glb', 512) }
// corredores KayKit
const K = { 'kk-adv/addons/kaykit_character_pack_adventures/Characters/gltf/': ['Barbarian', 'Knight', 'Mage', 'Rogue', 'Rogue_Hooded'], 'kk-skel/addons/kaykit_character_pack_skeletons/Characters/gltf/': ['Skeleton_Mage', 'Skeleton_Minion', 'Skeleton_Rogue', 'Skeleton_Warrior'] }
for (const [p, l] of Object.entries(K)) for (const n of l) {
  const d = await io.read(`${A}/${p}${n}.glb`)
  if (n === 'Knight') console.log('KK anims', d.getRoot().listAnimations().map(a => a.getName()).join(' '), '\n', d.getRoot().listNodes().filter(x => x.getMesh()).map(x => x.getName()).join(' '))
  keepAnims(d, { Sit_Chair_Idle: 'sit', Idle: 'idle', Cheer: 'cheer', Hit_A: 'hit', Walking_A: 'walk', Running_A: 'run', Lie_Down: 'lie' })
  await done(d, 'kk_' + n.toLowerCase() + '.glb', 512)
}
for (const p of ['LargeSquareTowerBricks', 'PointyTower', 'Bow_Wooden']) await done(await io.read(`${A}/q/${p}.glb`), p.toLowerCase() + '.glb', 256)
