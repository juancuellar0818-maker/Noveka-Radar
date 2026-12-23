// Ilustraciones 3D de los negocios de ejemplo, modeladas con funciones de distancia.
// ESC: 0 diente, 1 olla, 2 poste de barbería, 3 perro, 4 pan, 5 piedras.
precision highp float;
uniform vec2 uRes; uniform vec2 uOff; uniform int ESC;

float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smx(float a,float b,float k){return -sm(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float cyl(vec3 p,float r,float h,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r-e,h-e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float torus(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*ns(p)+.25*ns(p*2.03)+.125*ns(p*4.1)+.06*ns(p*8.2);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}

vec2 diente(vec3 p){
  p.y-=1.13; p.xz=rot(.5)*p.xz; p.xy=rot(-.1)*p.xy;
  float d=ell(p-vec3(0,.25,0),vec3(.86,.72,.72));
  for(int i=0;i<4;i++){vec2 s=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);
    d=sm(d,ell(p-vec3(s.x*.43,.72,s.y*.32),vec3(.44,.38,.4)),.22);}
  d=smx(d,-ell(p-vec3(0,1.2,0),vec3(.34,.34,.26)),.3);
  d=sm(d,cap(p,vec3(-.42,-.1,0),vec3(-.52,-1.02,.02),.42,.13),.3);
  d=sm(d,cap(p,vec3(.42,-.1,0),vec3(.5,-1.02,.02),.42,.13),.3);
  vec2 r=vec2(d,1.);
  vec3 q=p; q.x=abs(q.x);
  return r;
}
vec2 olla(vec3 p){
  vec3 q=p-vec3(0,.92,0);
  float o=ell(q,vec3(1.3,.98,1.3)); o=max(o,q.y-.34); o=max(o,-ell(q-vec3(0,.06,0),vec3(1.18,.9,1.18)));
  float rim=torus(q-vec3(0,.34,0),1.235,.075);
  float d=sm(o,rim,.06);
  for(int s=0;s<2;s++){float g=s==0?-1.:1.;vec3 a=q-vec3(g*1.34,.12,0);a.xy=rot(1.5708)*a.xy;
    d=sm(d,length(vec2(length(a.xz-vec2(0,0))-.2,a.y))-.075,.08);}
  d=max(d,-(p.y-.02));
  vec2 r=vec2(d,2.);
  float w=q.y-(.13+.012*sin(q.x*7.)*sin(q.z*6.));
  r=U(r,vec2(max(max(w,length(q.xz)-1.17),-q.y-.3),3.));
  // mazorca
  vec3 m=q-vec3(-.42,.3,.12); m.xy=rot(.32)*m.xy; m.yz=rot(-.35)*m.yz;
  float an=atan(m.z,m.x); float bump=.022*abs(sin(an*9.))*abs(sin(m.y*17.));
  r=U(r,vec2((cyl(m,.33+bump,.2,.05))*.75,4.));
  r=U(r,vec2(cyl(m,.15,.215,.02),5.));
  vec3 m2=q-vec3(.12,.26,-.58); m2.xy=rot(-.4)*m2.xy;m2.yz=rot(.3)*m2.yz;an=atan(m2.z,m2.x);bump=.02*abs(sin(an*9.))*abs(sin(m2.y*17.));
  r=U(r,vec2(cyl(m2,.29+bump,.18,.05)*.75,4.)); r=U(r,vec2(cyl(m2,.13,.195,.02),5.));
  // yuca y papa
  vec3 y=q-vec3(.52,.2,.22); y.xz=rot(.6)*y.xz; r=U(r,vec2(ell(y,vec3(.42,.19,.21)),6.));
  r=U(r,vec2(ell(q-vec3(.1,.17,.66),vec3(.25,.18,.22)),7.));
  r=U(r,vec2(ell(q-vec3(-.55,.14,-.42),vec3(.24,.17,.2)),6.));
  // cilantro
  for(int i=0;i<9;i++){float f=float(i);vec3 c=q-vec3(.62*sin(f*2.4)*(.35+.07*f),.44-.03*f*.5,.62*cos(f*2.4)*(.35+.07*f));
    c.y+=.06*float(i>4?1:0); c.xz=rot(f*1.7)*c.xz;c.xy=rot(.5*sin(f*3.))*c.xy;
    r=U(r,vec2(ell(c,vec3(.12,.018,.07)),8.));}
  return r;
}
vec2 poste(vec3 p){
  p.x+=.0; vec3 q=p-vec3(0,1.55,0);
  vec2 r=vec2(cyl(q,.42,1.,.02),10.);
  float g=cyl(q-vec3(0,1.12,0),.56,.13,.05); g=min(g,cyl(q+vec3(0,1.12,0),.56,.13,.05));
  g=min(g,cyl(q-vec3(0,1.3,0),.44,.08,.04)); g=min(g,cyl(q+vec3(0,1.3,0),.44,.08,.04));
  g=sm(g,length(q-vec3(0,1.68,0))-.34,.08);
  g=min(g,torus(q-vec3(0,.98,0),.45,.035)); g=min(g,torus(q+vec3(0,.98,0),.45,.035));
  g=min(g,cyl(p-vec3(0,.08,0),.78,.08,.05)); g=sm(g,cyl(p-vec3(0,.2,0),.3,.14,.03),.12);
  return U(r,vec2(g,11.));
}
vec2 perro(vec3 p){
  p.y-=1.36; p.xz=rot(-.32)*p.xz; p.xy=rot(.07)*p.xy;
  vec3 q=vec3(abs(p.x),p.yz);
  float h=ell(p-vec3(0,.18,0),vec3(.86,.8,.78));
  h=sm(h,ell(q-vec3(.36,-.22,.42),vec3(.4,.34,.4)),.25);
  h=sm(h,ell(p-vec3(0,-1.28,-.25),vec3(.82,.95,.66)),.3);
  vec2 r=vec2(h,20.);
  float hoc=ell(p-vec3(0,-.16,.68),vec3(.42,.32,.42)); hoc=sm(hoc,ell(q-vec3(.17,-.26,.8),vec3(.24,.22,.28)),.12);
  hoc=sm(hoc,ell(p-vec3(0,-.42,.62),vec3(.26,.18,.32)),.1);
  r=U(r,vec2(hoc,21.));
  vec3 e=q-vec3(.8,.28,-.02); e.xy=rot(-.3)*e.xy;
  float o=ell(e-vec3(.06,-.3,0),vec3(.2,.62,.4)); r=U(r,vec2(o,22.));
  r=U(r,vec2(ell(p-vec3(0,.02,1.08),vec3(.19,.135,.13)),23.));
  r=U(r,vec2(length(q-vec3(.33,.27,.7))-.105,23.));
  vec3 t=p-vec3(.03,-.62,.86); t.yz=rot(-.35)*t.yz; r=U(r,vec2(ell(t,vec3(.15,.25,.05)),24.));
  float col=torus((p-vec3(0,-.86,-.1)),.66,.085); r=U(r,vec2(col,25.));
  r=U(r,vec2(cyl((p-vec3(0,-1.08,.62)).xzy,.15,.035,.02),11.));
  return r;
}
vec2 pan(vec3 p){
  vec3 q=p-vec3(-.12,.6,-.1); q.xz=rot(.42)*q.xz;
  float d=ell(q,vec3(1.5,.74,.84)); d=smx(d,-(q.y+.58),.12);
  for(int i=0;i<4;i++){float x=-.84+.56*float(i);vec3 c=q-vec3(x,.7-.18*abs(x),0);c.xz=rot(-.75)*c.xz;
    float cut=ell(c,vec3(.1,.2,.62)); d=smx(d,-cut,.09);}
  d-=.014*fbm(q*7.);
  vec2 r=vec2(d*.85,30.);
  vec3 a=p-vec3(1.18,.25,1.02); a.y*=1.; float b=torus(a,.36,.235)-.012*fbm(p*9.); r=U(r,vec2(b*.9,31.));
  vec3 a2=p-vec3(.42,.24,1.42); float b2=torus(a2,.33,.225)-.012*fbm(p*9.); r=U(r,vec2(b2*.9,31.));
  return r;
}
vec2 piedras(vec3 p){
  vec3 a=p-vec3(0,.42,0); a.xz=rot(.3)*a.xz; vec2 r=vec2(ell(a,vec3(1.32,.42,.98)),40.);
  vec3 b=p-vec3(.08,1.13,.02); b.xz=rot(-.5)*b.xz;b.xy=rot(.04)*b.xy; r=U(r,vec2(ell(b,vec3(.98,.33,.76)),41.));
  vec3 c=p-vec3(-.05,1.7,0); c.xy=rot(-.05)*c.xy; r=U(r,vec2(ell(c,vec3(.62,.26,.52)),40.));
  r=U(r,vec2(length(p-vec3(0,2.33,0))-.37,42.));
  r=U(r,vec2(length(p-vec3(1.5,.24,.9))-.24,42.));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,0.); vec2 o;
  if(ESC==0)o=diente(p);else if(ESC==1)o=olla(p);else if(ESC==2)o=poste(p);else if(ESC==3)o=perro(p);else if(ESC==4)o=pan(p);else o=piedras(p);
  return U(r,o);
}
vec3 nor(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float sombra(vec3 o,vec3 d){float r=1.,t=.03;for(int i=0;i<48;i++){float h=map(o+d*t).x;r=min(r,7.*h/t);t+=clamp(h,.02,.2);if(r<.004||t>7.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.07*float(i);o+=(h-map(p+n*h).x)*s;s*=.72;}return clamp(1.-1.5*o,0.,1.);}

vec3 fondo(){
  if(ESC==0)return vec3(.055,.30,.275);
  if(ESC==1)return vec3(.80,.60,.38);
  if(ESC==2)return vec3(.030,.024,.017);
  if(ESC==3)return vec3(.20,.70,.86);
  if(ESC==4)return vec3(.80,.64,.42);
  return vec3(.018,.045,.14);
}
// albedo + brillo
vec4 mat(float m,vec3 p,vec3 n){
  if(m<.5)return vec4(fondo(),.0);
  if(m<1.5)return vec4(.90,.91,.88,.9);
  if(m<2.5)return vec4(mix(vec3(.30,.075,.035),vec3(.20,.045,.022),fbm(p*3.)),.45);
  if(m<3.5)return vec4(.62,.33,.05,.9);
  if(m<4.5)return vec4(.93,.60,.07,.5);
  if(m<5.5)return vec4(.80,.66,.36,.1);
  if(m<6.5)return vec4(.90,.80,.52,.3);
  if(m<7.5)return vec4(.82,.55,.16,.3);
  if(m<8.5)return vec4(.07,.27,.045,.3);
  if(m<10.5){float a=atan(p.z,p.x)/6.2831853;float s=fract(a*2.+p.y*.95);
    vec3 c=s<.25?vec3(.55,.035,.03):(s<.5?vec3(.84,.79,.68):(s<.75?vec3(.035,.075,.20):vec3(.84,.79,.68)));return vec4(c,1.);}
  if(m<11.5)return vec4(1.,.60,.20,2.);
  if(m<20.5)return vec4(.78,.36,.11,.15);
  if(m<21.5)return vec4(.93,.82,.66,.15);
  if(m<22.5)return vec4(.40,.13,.045,.15);
  if(m<23.5)return vec4(.018,.014,.013,1.4);
  if(m<24.5)return vec4(.86,.20,.22,.6);
  if(m<25.5)return vec4(.92,.13,.04,.5);
  if(m<30.5){vec3 q=p-vec3(-.12,.6,-.1);q.xz=rot(.42)*q.xz;float ins=smoothstep(.0,-.06,ell(q,vec3(1.5,.74,.84))+.035);
    vec3 c=mix(vec3(.46,.17,.045),vec3(.68,.33,.10),fbm(p*2.6)*1.1);c=mix(c,vec3(.90,.70,.42),ins);
    c=mix(c,vec3(.92,.84,.70),smoothstep(.5,.64,fbm(p*6.))*.55*max(n.y,0.));return vec4(c,.12);}
  if(m<31.5)return vec4(mix(vec3(.86,.56,.18),vec3(.70,.34,.08),smoothstep(.3,.62,fbm(p*3.5))),.2);
  if(m<40.5)return vec4(vec3(.045,.07,.13)+.03*fbm(p*5.),1.1);
  if(m<41.5)return vec4(vec3(.42,.47,.56)+.06*fbm(p*4.),.7);
  return vec4(1.,.66,.29,2.);
}
vec3 cielo(vec3 d){ // estudio: caja de luz arriba y otra lateral
  vec3 b=fondo(); vec3 c=mix(b*.6,mix(b,vec3(1),.45),smoothstep(-.2,1.,d.y));
  c+=2.2*smoothstep(.55,.75,d.y)*smoothstep(.5,.2,abs(d.x+.25));
  c+=1.5*smoothstep(.72,.86,dot(d,normalize(vec3(1.,.35,.3))));
  return c;
}
vec3 pintar(vec3 ro,vec3 rd,int rebote){
  float t=.1;vec2 h=vec2(1.,-1.);float mm=-1.;
  for(int i=0;i<150;i++){h=map(ro+rd*t);if(h.x<.0006*t){mm=h.y;break;}t+=h.x*.85;if(t>24.)break;}
  vec3 bg=fondo();
  if(mm<-.5)return bg*1.02;
  vec3 p=ro+rd*t,n=nor(p);if(mm<.5)n=vec3(0,1,0);
  vec4 m=mat(mm,p,n);
  vec3 L=normalize(vec3(-.55,.95,.6)),L2=normalize(vec3(.9,.4,-.35));
  float sh=sombra(p+n*.01,L),A=ao(p,n);
  float dif=max(dot(n,L),0.)*sh,wr=max(dot(n,L)*.5+.5,0.);
  vec3 ref=reflect(rd,n);float fr=pow(1.-max(dot(n,-rd),0.),5.);
  if(mm<.5){ // ciclorama: el piso se funde con el fondo y solo recibe sombra
    float v=mix(.36,1.02,sh*.75+.25)*mix(.62,1.,A);float lej=smoothstep(3.,9.,length(p.xz));
    return bg*mix(v,1.02,lej);
  }
  vec3 c=m.rgb*(dif*vec3(1.75,1.65,1.5)+(.34+.3*wr)*A*mix(vec3(1),bg*2.2+.35,.45)+.28*max(dot(n,L2),0.)*A);
  c+=m.rgb*bg*.5*max(-n.y,0.)*A;
  vec3 env=cielo(ref);
  float so=mix(.35,1.,A);
  if(m.a>1.9){env=mix(env,vec3(dot(env,vec3(.33))),.8);c=m.rgb*(env*1.5*so+.45*dif+.12)+pow(max(dot(ref,L),0.),60.)*2.*sh;}
  else c+=m.a*(mix(.045,.75,fr)*env*so+pow(max(dot(ref,L),0.),90.)*1.1*sh);
  c+=fr*.12*A;
  return c;
}
void main(){
  vec2 uv=((gl_FragCoord.xy+uOff)*2.-uRes)/uRes.y;
  vec3 ro,ta;float f=3.6;
  if(ESC==0){ro=vec3(0.,2.1,9.);ta=vec3(0,1.16,0);f=5.;}
  else if(ESC==1){ro=vec3(0.,6.4,7.);ta=vec3(0,.72,0);f=5.;}
  else if(ESC==2){ro=vec3(1.4,2.2,11.);ta=vec3(0,1.72,0);f=3.9;}
  else if(ESC==3){ro=vec3(0.,1.9,9.);ta=vec3(0,1.08,0);f=5.;}
  else if(ESC==4){ro=vec3(0.,5.2,8.2);ta=vec3(.12,.42,.3);f=4.6;}
  else {ro=vec3(0.,2.7,10.);ta=vec3(.12,1.22,0);f=4.2;}
  vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
  vec3 c=pintar(ro,normalize(uv.x*u+uv.y*v+f*w),0);
  c*=.60*(1.-.05*dot(uv,uv));
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.02; // ACES
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}
