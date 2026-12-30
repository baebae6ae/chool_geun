/** 불: 용의 입에서 비석으로 쏟아지는 불길과, 글자부터 녹아내리는 비석을 WebGL 셰이더 하나로 그린다 */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D stone,mask;uniform vec4 rect;uniform float time,heat,jet,ember;uniform vec2 mouth;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 ramp(float t){return clamp(vec3(t*2.3,t*t*1.35-.09,t*t*t*1.1-.42),0.,1.4);}
void main(){vec2 a=vec2(1.,1.7778);vec4 o=vec4(0.);vec2 u=(v-rect.xy)/rect.zw;
 if(u.x>-.02&&u.x<1.02&&u.y>-.05&&u.y<1.1&&heat<1.){
  float g=fb(u*vec2(7.,9.)),col=n(vec2(u.x*13.,3.)),k=smoothstep(.15,1.,heat);
  float sag=k*k*(.10+.55*col*col);vec2 q=vec2(u.x+(g-.5)*.05*k,u.y-sag*(1.-u.y*.35));
  vec4 s=texture2D(stone,clamp(q,0.,1.))*step(0.,q.y)*step(q.x,1.)*step(0.,q.x);
  float m=0.;float dr=n(vec2(u.x*24.,7.)),jt=h(v*917.);for(int i=0;i<12;i++){float f=(float(i)+jt)/12.;m=max(m,texture2D(mask,clamp(vec2(u.x+(g-.5)*.02*heat*f,u.y-(.03+.50*dr*dr*dr+.12*col)*heat*f),0.,1.)).a*(1.-f*.62));}
  float front=heat*1.75-.25-(u.y*.45)+(g-.5)*.55;float hot=smoothstep(-.25,.45,front)*s.a;
  vec3 c=s.rgb;vec3 lt=ramp(m*(.50+.40*min(1.,heat*3.))*(.85+.3*n(u*9.+vec2(0.,-time*1.6))))*s.a*smoothstep(0.,.12,heat)*(1.-smoothstep(.55,.85,heat));
  float g2=fb(u*vec2(11.,13.)+vec2(g*2.,-time*.15));float ck=smoothstep(.13,.0,abs(g2-.47))*(.75+.25*sin(time*4.+g*18.));vec3 lava=ramp(.02+.16*hot*heat+.30*g*heat+ck*(.34+.30*heat))*(.45+.6*g2);c=mix(c*(1.-.5*heat),lava*s.a+c*.10,hot*.95);c=max(c,lt);
  float gone=smoothstep(.62,1.,heat)*1.5-.2;float al=smoothstep(gone-.03,gone+.05,g*.62+u.y*.48);
  float rim=smoothstep(gone+.16,gone+.03,g*.62+u.y*.48)*step(.62,heat)*s.a;c+=ramp(.95)*rim*al;o=vec4(c*al,s.a*al);}
 if(jet>.001){vec2 b=vec2(rect.x+rect.z*.5,rect.y+rect.w*.34);vec2 d=(b-mouth)*a;float L=length(d);d/=L;vec2 r=(v-mouth)*a;float t=dot(r,d)/L,w=dot(r,vec2(-d.y,d.x))+(n(vec2(t*3.-time*5.,time))-.5)*.10*clamp(t,0.,1.);
  float reach=jet*1.55;float wd=.034+.20*pow(clamp(t,0.,1.6),1.05)+.12*smoothstep(.75,1.25,t);vec2 q=vec2(w/wd*1.25,t*3.4-time*4.6);float f=fb(q*vec2(1.5,1.)+fb(q*1.7+time*.6)*1.3);
  float body=smoothstep(1.05,.10,abs(w)/wd+(f-.5)*2.1);body*=smoothstep(-.015,.03,t)*smoothstep(reach,reach-.45,t+(f-.5)*.5)*smoothstep(1.75,1.0,t);
  float core=smoothstep(.75,0.,abs(w)/wd)*smoothstep(1.2,.1,t);float e=body*(.30+.62*f+.40*core)*min(1.,jet*1.6);
  vec3 c=ramp(e*1.05);o=vec4(o.rgb*(1.-.35*body)+c,max(o.a,min(1.,e*1.15)));
  vec2 z=(v-b)*a;float gl=exp(-dot(z,z)*9.)*jet*.28;o.rgb+=vec3(1.,.27,.04)*gl;}
 gl_FragColor=vec4(o.rgb,clamp(o.a,0.,1.));}`;

export interface Fire {
  /** heat 0~1 녹은 정도, jet 0~1 불길 세기. 이 폰에서 그리기 버거우면 false */
  draw: (time: number, heat: number, jet: number) => boolean;
  dispose: () => void;
}

/** rect: 비석이 놓인 자리, mouth: 불이 나오는 곳 (무대 0~1). WebGL이 없으면 null */
export function createFire(cv: HTMLCanvasElement, stone: HTMLCanvasElement, mask: HTMLCanvasElement, rect: [number, number, number, number], mouth: [number, number]): Fire | null {
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  [stone, mask].forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    gl.uniform1i(u(i ? 'mask' : 'stone'), i);
  });
  gl.uniform4f(u('rect'), ...rect);
  gl.uniform2f(u('mouth'), ...mouth);
  const [ut, uh, uj] = ['time', 'heat', 'jet'].map(u);
  // 느린 기기에서는 해상도를 낮춘다
  let last = 0;
  let slow = 0;
  const size = (w: number) => {
    cv.width = w;
    cv.height = Math.round((w * 16) / 9);
    gl.viewport(0, 0, cv.width, cv.height);
  };
  size(540);
  return {
    draw(time, heat, jet) {
      const dt = time - last;
      last = time;
      if (jet > 0.2 && dt > 0.034 && dt < 5) slow += dt > 0.2 ? 5 : 1;
      if (slow > 14) {
        if (cv.width <= 270) return dt < 0.2;
        size(cv.width > 400 ? 380 : 270);
        slow = 0;
      }
      gl.uniform1f(ut, time);
      gl.uniform1f(uh, heat);
      gl.uniform1f(uj, jet);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    },
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
