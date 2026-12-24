// node dev/shot.mjs url out.png [w h] [waitExpr]
import {chromium} from 'playwright-core'
const [u,o,w='1600',h='800',e='window.ok']=process.argv.slice(2)
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']})
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>/error|warn/.test(m.type())&&console.log(m.text().slice(0,400)));p.on('pageerror',x=>{console.log('ERR',x.message,x.stack?.split('\n')[1]);p.evaluate('window.ok=1').catch(()=>{})})
await p.goto(u);await p.waitForFunction(e,null,{timeout:45000}).catch(x=>console.log(x.message));console.log(JSON.stringify(await p.evaluate('window.info'),null,1));await p.screenshot({path:o});await b.close()
