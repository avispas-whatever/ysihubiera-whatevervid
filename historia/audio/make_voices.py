"""Voces de un vídeo de humor con Kokoro (gratis, Apache 2.0): un WAV por línea, acelerado hasta caber en su hueco.
Antes: bash voces/instalar.sh (carpeta voces/ del repositorio). Uso: make_voices.py videos/x.json carpeta_voces
make_comedy.py las usa si están en out/voces/<id>/."""
import json, os, subprocess, sys
ep=json.load(open(sys.argv[1]))
V={'hook':('em_alex',1.1),'narrator':('em_alex',1.1),'black':('em_alex',1.0),'captain':('em_santa',1.1),'statue':('ef_dora',1.05)}
L=ep['lines'];sp={i:V[l['who']][1] for i,l in enumerate(L)};todo=set(sp)
OUT = f"out/voces/{ep['id']}"; os.makedirs(OUT, exist_ok=True); dur = {}
for r in range(4):
    json.dump([dict(id=f'{i:02d}',voz=V[L[i]['who']][0],velocidad=round(sp[i],2),texto=L[i]['text'].replace('*','')) for i in sorted(todo)],open(f'{OUT}/guion.json','w'))
    subprocess.run([os.path.expanduser('~/.voces/kokoro/venv/bin/python'),f'{sys.argv[2]}/kokoro.py','--guion',f'{OUT}/guion.json','--salida', OUT],check=True,stdout=subprocess.DEVNULL)
    dur.update(json.load(open(f'{OUT}/duraciones.json')));n=set()
    for i in todo:
        slot=L[i]['to']-L[i]['from']
        if dur[f'{i:02d}']>slot+.1 and sp[i]<1.4: sp[i]=min(1.4,sp[i]*dur[f'{i:02d}']/slot*1.03);n.add(i)
    todo=n
    if not n:break
for i,l in enumerate(L):print(i,l['who'],round(l['to']-l['from'],2),dur[f'{i:02d}'],round(sp[i],2),l['text'])
