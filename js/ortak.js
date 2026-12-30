// Ortak ışık: bütün gölgelendiriciler aynı güneşi, göğü, gölgeyi ve havayı kullanır.
import * as T from 'three'; import { TEL } from './doku.js';
export const U = { zm: { value: 0 }, gun: { value: new T.Vector3(-.72, .6, -.36).normalize() }, gunR: { value: new T.Color(3.4, 3.0, 2.4) }, gokU: { value: new T.Color(.42, .62, .95) }, gokH: { value: new T.Color(.7, .8, .85) }, yer: { value: new T.Color(.12, .16, .07) }, sisR: { value: new T.Color(.62, .74, .78) }, sis: { value: new T.Vector2(.012, .05) }, gol: { value: null }, golM: { value: new T.Matrix4() }, gur: { value: null }, pal: { value: [...Array(16)].map(() => new T.Color()) }, buK: { value: .5 } };
export const ISIK = `
uniform float zm;uniform vec3 gun,gunR,gokU,gokH,yer,sisR;uniform vec2 sis;uniform highp sampler2DShadow gol;uniform mat4 golM;uniform sampler2D gur;
float golge(vec3 p,vec3 n){vec4 q=golM*vec4(p+n*.2,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;c.z-=.0009;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283,s=0.;vec2 e=vec2(cos(a),sin(a))*${TEL ? '.0007' : '.0006'};
${TEL ? 's=texture(gol,c+vec3(e,0.))+texture(gol,c-vec3(e,0.))+texture(gol,c+vec3(-e.y,e.x,0.)*.6);s/=3.;' : 's=texture(gol,c)+texture(gol,c+vec3(e,0.))+texture(gol,c-vec3(e,0.))+texture(gol,c+vec3(-e.y,e.x,0.))+texture(gol,c+vec3(e.y,-e.x,0.))+texture(gol,c+vec3(e.x+e.y,e.y-e.x,0.)*.5)+texture(gol,c-vec3(e.x+e.y,e.y-e.x,0.)*.5);s/=7.;'}
float k=max(max(abs(c.x-.5),abs(c.y-.5))*2.,0.);return mix(s,1.,smoothstep(.86,1.,k));}
vec3 ortam(vec3 n){return mix(mix(yer,gokH*.62,smoothstep(-1.,.15,n.y)),gokU,smoothstep(-.1,1.,n.y));}
vec3 gokR(vec3 d){float y=max(d.y,0.);vec3 c=mix(gokH*1.02,gokU*.9,pow(y,.42));float s=max(dot(d,gun),0.);return c+gunR*(pow(s,7.)*.07+pow(s,90.)*.35);}
vec3 hava(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=d;float k=1.-exp(-pow(d*sis.x,1.35)),b=(1.-exp(-d*sis.y*.35))*exp(-max(p.y,0.)*.32);k=clamp(k+b*(1.-k),0.,.97);float s=pow(max(dot(v,gun),0.),5.);return mix(c,sisR+gunR*s*.16,k);}
vec3 isik(vec3 a,vec3 n,vec3 p,float gl,float ao,float yan,float prl,float pur){vec3 v=normalize(cameraPosition-p);float l=dot(n,gun),f=max(l,0.);f=mix(f,max((l+.45)/1.45,0.),min(yan,.6));vec3 c=a*(gunR*f*gl*.27+ortam(n)*ao*1.25);
if(yan>0.){float g=pow(max(dot(-v,gun),0.),3.)*.8+max(-l,0.)*.55;c+=a*a*vec3(1.5,1.7,.45)*gunR*g*yan*gl*.95;}
if(prl>0.){vec3 h=normalize(gun+v);float m=2./(pur*pur*pur*pur+.002)-2.;m=clamp(m,2.,900.);c+=gunR*prl*pow(max(dot(n,h),0.),m)*(m+8.)*.02*f*gl;float fr=prl+(1.-prl)*pow(1.-max(dot(n,v),0.),5.);c+=gokR(reflect(-v,n))*fr*(1.-pur)*ao*.8;}return c;}
`;
const VB = `attribute vec4 iR;varying vec3 vP,vN;varying vec4 vI;uniform float zm;`;
// tek tarifle iki malzeme: ekrana çizilen ve gölge haritasına yazılan
export function mal({ v = '', vb = '', f = '', fb = '', yan = T.FrontSide, tanim = {}, u = {}, golgeAt = 1, tek = 0 }) {
  const vs = d => `${VB}${vb}\nvoid main(){vec3 pos=position,nor=normal;mat4 M=modelMatrix${tek ? '' : '*instanceMatrix'};vI=${tek ? 'vec4(1.)' : 'iR'};${v}\nvec4 w=M*vec4(pos,1.);\n#ifdef SALLA\nw.xyz+=sal;\n#endif\nvP=w.xyz;vN=normalize(mat3(M)*nor);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const uni = { ...U, ...u }, m = new T.ShaderMaterial({ uniforms: uni, vertexShader: vs(0), fragmentShader: `${ISIK}varying vec3 vP,vN;varying vec4 vI;${fb}\nvoid main(){vec3 N=normalize(vN);\n${f}\n}`, side: yan, defines: tanim }); m.golgeAt = golgeAt;
  if (golgeAt) m.md = new T.ShaderMaterial({ uniforms: uni, vertexShader: vs(1), fragmentShader: `${ISIK}varying vec3 vP,vN;varying vec4 vI;${fb}\nvoid main(){vec3 N=normalize(vN);\n${tanim.KESIK ? f.split('//--')[0] : ''}\ngl_FragColor=vec4(1.);}`, side: tanim.KESIK ? T.DoubleSide : yan, defines: { ...tanim, DERIN: 1 }, colorWrite: false }); return m; }
// kameranın içinden geçtiği parçalar noktalanarak kaybolur
export const YAKIN = `if(length(vP-cameraPosition)<1.3+1.7*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453))discard;`;
export const SON = `gl_FragColor=vec4(hava(c,vP),1.);`;
