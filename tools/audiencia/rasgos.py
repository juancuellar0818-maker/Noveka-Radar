# Rasgos medibles por video (sin modelo): cortes, movimiento, segundos quietos, volumen y hojas de cuadros.
# Uso: python tools/audiencia/rasgos.py [id ...]   Lee datos/mp4/*.mp4, escribe datos/rasgos.json y datos/hojas/<id>-gancho.jpg / -todo.jpg
import cv2, numpy as np, json, glob, os, sys, subprocess, wave
A=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(A,'datos'); H=os.path.join(D,'hojas'); os.makedirs(H,exist_ok=True)
def ff():
    d=A
    while os.path.dirname(d)!=d:
        c=os.path.join(d,'render/preview/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe')
        if os.path.exists(c): return c
        d=os.path.dirname(d)
FF=ff()
def audio(f):
    w=os.path.join(D,'tmp.wav'); r=subprocess.run([FF,'-y','-v','error','-i',f,'-ac','1','-ar','16000','-c:a','pcm_s16le',w],cwd=os.path.dirname(FF),capture_output=True)
    if r.returncode or not os.path.exists(w): return None
    with wave.open(w) as x: a=np.frombuffer(x.readframes(x.getnframes()),np.int16)/32768
    os.remove(w); n=1600; k=len(a)//n; return [round(float(20*np.log10(np.sqrt((a[i*n:(i+1)*n]**2).mean())+1e-6)),1) for i in range(k)]
def hoja(cu,cols,out,w):
    h=int(w*16/9); im=[]
    for t,f in cu:
        g=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA); cv2.rectangle(g,(0,0),(62,20),(0,0,0),-1); cv2.putText(g,f'{t:.1f}s',(3,15),cv2.FONT_HERSHEY_SIMPLEX,.5,(255,255,255),1); im.append(g)
    while len(im)%cols: im.append(np.zeros((h,w,3),np.uint8))
    cv2.imwrite(out,np.vstack([np.hstack(im[i:i+cols]) for i in range(0,len(im),cols)]),[cv2.IMWRITE_JPEG_QUALITY,82])
p=os.path.join(D,'rasgos.json'); R=json.load(open(p)) if os.path.exists(p) else {}
for f in sorted(glob.glob(os.path.join(D,'mp4','*.mp4'))):
    i=os.path.basename(f)[:-4]
    if sys.argv[1:] and i not in sys.argv[1:]: continue
    if i in R and not sys.argv[1:]: continue
    v=cv2.VideoCapture(f); fps=v.get(5) or 30; prev=None; dif=[]; q=[0,.5,1,1.5,2,2.5,3,4]; g=[]; todo=[]; n=0; paso=2.0
    while True:
        ok,fr=v.read()
        if not ok: break
        t=n/fps
        if q and t>=q[0]-1e-6: g.append((q.pop(0),fr))
        if t>=len(todo)*paso-1e-6: todo.append((t,fr))
        s=cv2.resize(fr,(54,96),interpolation=cv2.INTER_AREA).astype(np.int16)
        if prev is not None: dif.append(float(np.abs(s-prev).mean()))
        prev=s; n+=1
    d=np.array(dif); seg=[round(float(d[int(k*fps):int((k+1)*fps)].mean()),2) for k in range(int(len(d)/fps))]
    med=np.array([np.median(d[max(0,k-8):k+9]) for k in range(len(d))]); c=[]
    for k in np.where((d>14)&(d>4*med+4))[0]:
        if not c or k/fps-c[-1]>.4: c.append(round((k+1)/fps,2))
    R[i]=dict(dur=round(n/fps,2),fps=round(fps,2),cortes=c,mov_seg=seg,quietos=sum(x<.6 for x in seg),vol_100ms=audio(f))
    hoja(g,8,os.path.join(H,i+'-gancho.jpg'),180); hoja(todo,10,os.path.join(H,i+'-todo.jpg'),150)
    print(i,R[i]['dur'],'cortes',len(c),'quietos',R[i]['quietos'],flush=True)
    json.dump(R,open(p,'w'))
