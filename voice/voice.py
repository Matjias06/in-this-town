#!/usr/bin/env python3
"""Free voice on your own computer (Kokoro). script.json -> voice.wav + cues.json

    python voice.py script.json out_folder [--models folder]

script.json: {"voice":"am_adam","speed":1.4,"lines":[{"scene":"rule","say":"In this town, ...","pause":0.2}, ...]}
speed 1.4 plays the voice faster AND higher, which is the sound of the big town channels.
A line may have its own "voice", "speed" (faster and higher) and "rate" (faster, same pitch).
"""
import hashlib,json,os,re,sys,wave
import numpy as np
VOICES=dict(af_heart=3,af_bella=2,am_adam=11,am_echo=12,am_eric=13,am_fenrir=14,am_liam=15,am_michael=16,am_onyx=17,am_puck=18,bf_emma=21,bm_george=26)
R=48000
norm=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
def models(a):
    here=os.path.dirname(os.path.abspath(__file__))
    for d in [a,os.environ.get('TOWN_MODELS'),here+'/models']:
        if d and os.path.exists(d+'/kokoro-multi-lang-v1_0/model.onnx'):return d
    sys.exit('The voice is missing. Run:  bash setup.sh')
def extra(texts,d,out):
    """the dictionary lacks many plurals and forms like "that's". Words it lacks are silently skipped, so build them here"""
    D={}
    for l in open(d+'/lexicon-us-en.txt',encoding='utf8'):
        a=l.split(); D.setdefault(a[0].lower(),a[1:])
    add={}
    def es(b): return b+(['ɪ','z'] if b[-1] in 'szʃʒʤʧ' else ['s'] if b[-1] in 'ptkfθ' else ['z'])
    def ed(b): return b+(['ɪ','d'] if b[-1] in 'td' else ['t'] if b[-1] in 'pkfsʃʧθ' else ['d'])
    for w in {x for t in texts for x in re.findall(r"[a-z]+(?:'[a-z]+)?",t.lower().replace('\u2019',"'"))}:
        if w in D: continue
        g=lambda b:D.get(b); r=None
        if w.endswith("'s") and g(w[:-2]): r=es(g(w[:-2]))
        elif w.endswith('ies') and g(w[:-3]+'y'): r=es(g(w[:-3]+'y'))
        elif w.endswith('s') and g(w[:-1]): r=es(g(w[:-1]))
        elif w.endswith('es') and g(w[:-2]): r=es(g(w[:-2]))
        elif w.endswith('ied') and g(w[:-3]+'y'): r=ed(g(w[:-3]+'y'))
        elif w.endswith('ed') and (g(w[:-2]) or g(w[:-1])): r=ed(g(w[:-2]) or g(w[:-1]))
        elif w.endswith('ing') and (g(w[:-3]) or g(w[:-3]+'e') or g(w[:-4])): r=(g(w[:-3]) or g(w[:-3]+'e') or g(w[:-4]))+['ɪ','ŋ']
        if r: add[w]=r
        else: print('NO PRONUNCIATION for',w,'- write it another way in "read"')
    f=out+'/words-extra.txt'; open(f,'w',encoding='utf8').write(''.join(f"{v} {' '.join(r)}\n" for w,r in sorted(add.items()) for v in dict.fromkeys([w,w.capitalize()]))); return f
def tts(m,x):
    import sherpa_onnx as s
    d=m+'/kokoro-multi-lang-v1_0'
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=d+'/model.onnx',voices=d+'/voices.bin',tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data',lexicon=d+'/lexicon-us-en.txt,'+x),num_threads=4)))
def resample(x,sr,k):
    """play sr audio k times faster (and higher) at 48 kHz"""
    n=int(len(x)*R/(sr*k)); return np.interp(np.arange(n)*(sr*k/R),np.arange(len(x)),x).astype('f4')
def trim(x,sr):
    e=np.abs(x)>.012; i=np.flatnonzero(e)
    return x[max(0,i[0]-int(.03*sr)):i[-1]+int(.09*sr)] if len(i) else x
def guess(text,x,sr):
    """word times from the length of the words, stretched over the parts that are not silent"""
    h=sr//100; loud=np.array([np.abs(x[i:i+h]).max()>.02 for i in range(0,len(x),h)]); c=np.cumsum(loud); W=text.split(); L=[len(norm(w))+1.5 for w in W]; tot=sum(L); out=[]; p=0
    for w,l in zip(W,L):
        a=int(np.searchsorted(c,c[-1]*p/tot+.5)); p+=l; b=int(np.searchsorted(c,c[-1]*p/tot)); out.append([w,a/100,max(a+3,b)/100])
    return out
class Ear:
    """exact word times, only if the optional Parakeet model is there"""
    def __init__(s,m):
        d=m+'/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'; s.r=None
        if os.path.exists(d+'/tokens.txt'):
            import sherpa_onnx as q
            s.r=q.OfflineRecognizer.from_transducer(encoder=d+'/encoder.int8.onnx',decoder=d+'/decoder.int8.onnx',joiner=d+'/joiner.int8.onnx',tokens=d+'/tokens.txt',model_type='nemo_transducer')
    def hear(s,x,sr):
        st=s.r.create_stream(); y=np.interp(np.arange(int(len(x)*16000/sr))*sr/16000,np.arange(len(x)),x).astype('f4'); y=np.concatenate([np.zeros(4800,'f4'),y,np.zeros(8000,'f4')]); st.accept_waveform(16000,y); s.r.decode_stream(st); W=[]
        for k,t in zip(st.result.tokens,st.result.timestamps):
            if k.startswith((' ','▁')) or not W: W.append([k.strip(' ▁'),max(0,t-.3)])
            else: W[-1][0]+=k
        return [w for w in W if w[0]]
    def times(s,text,x,sr):
        import difflib
        g=guess(text,x,sr)
        if not s.r: return g,text
        h=s.hear(x,sr); A=[norm(w) for w,_,_ in g]; B=[norm(w) for w,_ in h]; k={}
        for a,b,n in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
            for i in range(n): k[a+i]=h[b+i][1]
        # words that were heard differently are placed between their neighbours, in proportion to the guess
        ks=[-1]+sorted(k)+[len(g)]; T=lambda i:0 if i<0 else len(x)/sr if i>=len(g) else k[i]; G=lambda i:0 if i<0 else len(x)/sr if i>=len(g) else g[i][1]
        for i in range(len(g)):
            if i not in k:
                a=max(q for q in ks if q<i); b=min(q for q in ks if q>i); f=(G(i)-G(a))/max(.01,G(b)-G(a)); k[i]=T(a)+(T(b)-T(a))*f
        for i in range(len(g)): g[i][1]=k[i]; g[i][2]=min(k[i]+.9,k.get(i+1,len(x)/sr))
        return g,' '.join(w for w,_ in h)
def main():
    a=[v for v in sys.argv[1:] if not v.startswith('--')]; S=json.load(open(a[0])); out=a[1]; os.makedirs(out,exist_ok=True); m=models(sys.argv[sys.argv.index('--models')+1] if '--models' in sys.argv else None); T=E=None; X=extra([l.get('read',l['say']) for l in S['lines']],m+'/kokoro-multi-lang-v1_0',out); C=out+'/.cache'; os.makedirs(C,exist_ok=True); exact=os.path.exists(m+'/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/tokens.txt'); snd=[]; n=0; W=[]; lines=[]
    for i,l in enumerate(S['lines']):
        v=l.get('voice',S.get('voice','am_adam')); k=l.get('speed',S.get('speed',1.4)); txt=l.get('read',l['say']); rate=l.get('rate',S.get('rate',1.0)); f=C+'/'+hashlib.md5(f'{v}|{rate}|v2|{txt}|{exact}'.encode()).hexdigest()
        if not os.path.exists(f+'.json'):
            T=T or tts(m,X); E=E or Ear(m); g=T.generate(txt,sid=VOICES[v],speed=rate); x=trim(np.array(g.samples,'f4'),g.sample_rate); w,heard=E.times(txt,x,g.sample_rate); np.save(f+'.npy',x); json.dump([g.sample_rate,w,heard],open(f+'.json','w'))
        x=np.load(f+'.npy'); sr,w,heard=json.load(open(f+'.json'))
        say=l['say'].split()
        if len(say)==len(w): w=[[s,p,q] for s,(_,p,q) in zip(say,w)]
        y=resample(x,sr,k); rms=np.sqrt((y[np.abs(y)>.02]**2).mean()); y*=min(.11/rms,.95/np.abs(y).max()); t0=n/R
        W+=[dict(w=s,s=round(t0+p/k,3),e=round(t0+q/k,3),line=i,scene=l.get('scene')) for s,p,q in w]; pause=np.zeros(int(l.get('pause',S.get('pause',.18))*R),'f4'); snd+=[y,pause]; n+=len(y)+len(pause)
        lines.append(dict(scene=l.get('scene'),s=round(t0,3),e=round(t0+len(y)/R,3),say=l['say']))
        if norm(heard)!=norm(l['say']): print('CHECK',i,'|',l['say'],'| heard:',heard)
    x=np.concatenate(snd+[np.zeros(int(S.get('end',1.2)*R),'f4')]); o=wave.open(out+'/voice.wav','wb'); o.setparams((1,2,R,0,'NONE','')); o.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
    json.dump(dict(dur=round(len(x)/R,3),lines=lines,words=W,exact=exact),open(out+'/cues.json','w')); print(f'{len(x)/R:.1f} seconds, {len(W)} words')
if __name__=='__main__': main()
