// Levanta el servidor de salas (8787) y Vite (5173) juntos.
import { spawn, execFileSync } from 'node:child_process'
execFileSync('npx', ['esbuild', 'server/index.ts', '--bundle', '--platform=node', '--target=node22', '--format=cjs', '--outfile=api/_servidor.cjs', '--log-level=error'], { stdio: 'inherit' })
const a = spawn('node', ['api/_servidor.cjs'], { stdio: 'inherit', env: { ...process.env, PUERTO: '8787' } }), b = spawn('npx', ['vite'], { stdio: 'inherit' })
const fin = () => { a.kill(); b.kill(); process.exit() }
process.on('SIGINT', fin); process.on('SIGTERM', fin); a.on('exit', fin); b.on('exit', fin)
