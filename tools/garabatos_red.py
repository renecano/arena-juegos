"""Segundo paso de tools/garabatos.py: entrena la red (necesita torch) y escribe data/garabatos.json.gz. Uso: python3 tools/garabatos_red.py carpeta_temporal"""
import sys, os; D = sys.argv[1]
import numpy as np, torch, json, base64, time
torch.set_num_threads(3); torch.manual_seed(1)
z=np.load(D+'/f.npz'); X=torch.from_numpy(z['X'].astype(np.float32)); y=torch.from_numpy(z['y']).long(); print(X.shape)
g=torch.Generator().manual_seed(0); p=torch.randperm(len(X),generator=g); te=p[:15000]; tr=p[15000:]
net=torch.nn.Sequential(torch.nn.Linear(784,224),torch.nn.ReLU(),torch.nn.Dropout(.25),torch.nn.Linear(224,244)); EP=9; B=512
opt=torch.optim.AdamW(net.parameters(),2e-3,weight_decay=.02); sch=torch.optim.lr_scheduler.OneCycleLR(opt,4e-3,total_steps=EP*(len(tr)//B+1)); t=time.time()
for e in range(EP):
    net.train()
    for i in range(0,len(tr),B):
        if i==0: q=tr[torch.randperm(len(tr))]
        b=q[i:i+B]; l=torch.nn.functional.cross_entropy(net(X[b]),y[b],label_smoothing=.05); opt.zero_grad(); l.backward(); opt.step(); sch.step()
    net.eval()
    with torch.no_grad(): o=net(X[te]); r=(o.argsort(1,descending=True)==y[te][:,None]).float().argmax(1)
    print(e,'top1',(r<1).float().mean().item(),'top5',(r<5).float().mean().item(),round(time.time()-t),flush=True)
W=[]
for l in (net[0],net[3]):
    w=l.weight.detach().numpy(); s=np.abs(w).max(1,keepdims=True)/127; W.append((np.round(w/s).astype(np.int8),s[:,0].astype(np.float32),l.bias.detach().numpy().astype(np.float32)))
np.savez(D+'/w.npz',*[a for w in W for a in w]); print('ok')

# --- Empaquetado: pesos en 8 bits y 14 dibujos reconocibles por palabra
import gzip, base64
from garabatos import rasgos
w=np.load(D+'/w.npz'); a=[w[k] for k in w.files]; M=json.load(open(D+'/muestras.json'))
W1,s1,b1,W2,s2,b2=a; f=lambda x:(np.maximum(x@(W1.T*s1)+b1,0))@(W2.T*s2)+b2
b=lambda x:base64.b64encode(x.tobytes()).decode(); out=[]; bien=[]
for i,ds in enumerate(M):
    o=f(np.stack([rasgos(d) for d in ds])); o-=o.max(1,keepdims=True); p=np.exp(o); p=(p/p.sum(1,keepdims=True))[:,i]; q=np.argsort(-p); sel=[ds[k] for k in q[:40]]; bien.append(float((p>.5).mean()))
    r=np.random.default_rng(i); sel=[sel[k] for k in r.permutation(len(sel))[:14]]; out.append([[ [int(v) for xy in zip(s[0],s[1]) for v in xy] for s in d] for d in sel])
c=json.dumps({'h':len(W1),'w1':b(W1),'s1':b(s1),'b1':b(b1),'w2':b(W2),'s2':b(s2),'b2':b(b2),'m':out},separators=(',',':')).encode()
open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/data/garabatos.json.gz','wb').write(gzip.compress(c,9,mtime=0)); print(np.mean(bien))
