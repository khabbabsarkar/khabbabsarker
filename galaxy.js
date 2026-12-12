(async function initInnominateGalaxy(){
  const host=document.getElementById('galaxy-canvas-host');
  const viewport=document.getElementById('galaxy-viewport');
  if(!host||!viewport)return;
  const fallback=document.getElementById('galaxy-fallback');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let THREE;
  try{THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');}
  catch(error){if(fallback)fallback.hidden=false;console.warn('INNOMINATE Galaxy: Three.js could not be loaded.',error);return;}
  if(!host.isConnected)return;
  const scene=new THREE.Scene();scene.fog=null; // Keep all atmospheric fog disabled for a crisp, clear-space presentation.
  const camera=new THREE.PerspectiveCamera(48,1,.1,180);
  camera.position.set(0,1.5,25);
  let renderer;
  try {
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',precision:'highp',depth:true,stencil:false});
  } catch(error) {
    if(fallback){fallback.hidden=false;fallback.textContent='3D visualization is unavailable because this browser could not create a WebGL graphics context. Try an updated browser with hardware acceleration enabled.';}
    console.warn('INNOMINATE Galaxy: WebGL renderer could not be created.',error);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.matchMedia('(max-width: 700px)').matches?1.75:2));
  renderer.setSize(host.clientWidth,host.clientHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.2;
  renderer.physicallyCorrectLights=true;
  renderer.sortObjects=true;
  const maxTextureAnisotropy=renderer.capabilities.getMaxAnisotropy();
  renderer.domElement.setAttribute('aria-label','Interactive 3D cybersecurity universe. Use the left and right arrow keys to choose a knowledge node, Enter to inspect it, and Escape to clear the selection. Pointer users can drag to orbit, pinch or scroll to zoom, and select objects to inspect them.');
  renderer.domElement.setAttribute('tabindex','0');
  renderer.domElement.setAttribute('role','application');
  renderer.domElement.setAttribute('title','Interactive 3D universe. Keyboard: Left/Right to choose a node, Enter to inspect, Escape to clear.');
  host.appendChild(renderer.domElement);
  const handleContextLost=(event)=>{event.preventDefault();if(fallback){fallback.hidden=false;fallback.textContent='The 3D graphics context was interrupted. The visualization will resume if the browser restores it.';}if(raf){cancelAnimationFrame(raf);raf=0;}};
  const handleContextRestored=()=>{if(fallback)fallback.hidden=true;if(visible&&docVisible&&!raf)animate();};
  renderer.domElement.addEventListener('webglcontextlost',handleContextLost,false);
  renderer.domElement.addEventListener('webglcontextrestored',handleContextRestored,false);
  scene.add(new THREE.AmbientLight(0x9db7d5,.95));
  const keyLight=new THREE.DirectionalLight(0xe8f6ff,3.25);keyLight.position.set(-8,10,13);scene.add(keyLight);
  const cyanFill=new THREE.PointLight(0x2cffff,54,64);cyanFill.position.set(-9,3,8);scene.add(cyanFill);
  const purpleLight=new THREE.PointLight(0x9b70ff,36,58);purpleLight.position.set(9,-5,-8);scene.add(purpleLight);
  const warmRim=new THREE.PointLight(0xffb66b,26,64);warmRim.position.set(1,9,-12);scene.add(warmRim);
  const magentaFill=new THREE.PointLight(0xc04fff,23,66);magentaFill.position.set(-12,-8,-10);scene.add(magentaFill);

  const palette={identity:0x2cffff,skill:0xe0afff,tool:0x45d6a5,learning:0xf6b95b,secondary:0x5f9fff};
  const nodes=[
    {id:'innominate',name:'INNOMINATE',category:'CENTRAL IDENTITY',domain:'Cybersecurity',desc:'Khabbab Sarker — Security Researcher. The central identity connecting my cybersecurity interests, tools, and learning journey.',type:'identity',pos:[0,0,0],size:.78},
    {id:'web',name:'Web Security',category:'PRIMARY SKILL',domain:'Web Security',desc:'Exploring web application security, common vulnerability classes, and secure web systems.',type:'skill',pos:[-5.4,3.1,-1],size:.48},
    {id:'pentest',name:'Penetration Testing',category:'PRIMARY SKILL',domain:'Offensive Security',desc:'Learning and applying structured security testing and vulnerability assessment methods.',type:'skill',pos:[-1.5,5.2,-2],size:.49},
    {id:'osint',name:'OSINT',category:'PRIMARY SKILL',domain:'Open-Source Intelligence',desc:'Collecting and correlating publicly available information for reconnaissance and digital investigation.',type:'skill',pos:[4.3,3.8,-1],size:.5},
    {id:'forensics',name:'Digital Forensics',category:'PRIMARY SKILL',domain:'Digital Investigation',desc:'Preserving, examining, and analyzing digital evidence and artifacts.',type:'skill',pos:[6,-.3,-2],size:.48},
    {id:'ai',name:'AI Security',category:'PRIMARY SKILL',domain:'Artificial Intelligence',desc:'Exploring AI security concepts, LLM risks, and responsible AI practices.',type:'skill',pos:[3.3,-4.5,-1],size:.49},
    {id:'network',name:'Networking',category:'PRIMARY SKILL',domain:'Network Security',desc:'Understanding network fundamentals, traffic, services, and network analysis.',type:'skill',pos:[-2,-5,-2],size:.48},
    {id:'research',name:'Security Research',category:'PRIMARY SKILL',domain:'Security Research',desc:'Investigating systems, understanding weaknesses, and continuously building security knowledge.',type:'skill',pos:[-6,-1.4,-2],size:.48},
    {id:'webapp',name:'Web Application Security',category:'SPECIALIZATION',domain:'Web Security',desc:'Assessing web applications and APIs for security weaknesses.',type:'secondary',pos:[-8.4,4.2,1],size:.32,parent:'web'},
    {id:'vuln',name:'Vulnerability Analysis',category:'SPECIALIZATION',domain:'Security Assessment',desc:'Identifying, validating, and understanding security vulnerabilities.',type:'secondary',pos:[-3.2,7.5,1],size:.32,parent:'pentest'},
    {id:'bug',name:'Bug Hunting',category:'SPECIALIZATION',domain:'Vulnerability Research',desc:'Learning to identify and responsibly report security vulnerabilities.',type:'secondary',pos:[-7.2,-3.5,1],size:.32,parent:'pentest'},
    {id:'netanalysis',name:'Network Analysis',category:'SPECIALIZATION',domain:'Networking',desc:'Examining network hosts, services, and traffic to understand exposure.',type:'secondary',pos:[-1.3,-7.8,1],size:.32,parent:'network'},
    {id:'investigation',name:'Digital Investigation',category:'SPECIALIZATION',domain:'Digital Forensics',desc:'Correlating digital artifacts and publicly available information during investigations.',type:'secondary',pos:[8.1,-1.4,1],size:.32,parent:'forensics'},
    {id:'llm',name:'AI / LLM Security',category:'SPECIALIZATION',domain:'AI Security',desc:'Learning about LLM application risks, prompt security, and AI threat models.',type:'secondary',pos:[5.5,-6.5,1],size:.32,parent:'ai'},
    {id:'recon',name:'Reconnaissance',category:'SPECIALIZATION',domain:'OSINT',desc:'Mapping public-facing assets and gathering information during security research.',type:'secondary',pos:[7.3,5.8,1],size:.32,parent:'osint'},
    {id:'sqli',name:'SQL Injection Testing',category:'SPECIALIZATION',domain:'Web Security',desc:'Understanding and assessing SQL injection risks in authorized testing environments.',type:'secondary',pos:[-9,-.2,2],size:.32,parent:'web'},
    {id:'shodan',name:'Shodan',category:'OSINT TOOL',domain:'Asset Discovery',desc:'A search engine for internet-connected devices and exposed services.',type:'tool',pos:[8.8,7.1,-2],size:.27,parent:'osint'},
    {id:'sherlock',name:'Sherlock',category:'OSINT TOOL',domain:'Username Investigation',desc:'An open-source tool for finding accounts associated with a username across social platforms.',type:'tool',pos:[10.1,4.1,0],size:.27,parent:'osint'},
    {id:'spiderfoot',name:'SpiderFoot',category:'OSINT TOOL',domain:'OSINT Automation',desc:'An OSINT automation tool that gathers and correlates information about targets.',type:'tool',pos:[9.8,1.9,-3],size:.27,parent:'osint'},
    {id:'burp',name:'Burp Suite',category:'WEB SECURITY TOOL',domain:'Web Application Testing',desc:'A platform for testing web application security and inspecting HTTP traffic.',type:'tool',pos:[-10,5.5,-2],size:.27,parent:'web'},
    {id:'zap',name:'OWASP ZAP',category:'WEB SECURITY TOOL',domain:'Web Application Testing',desc:'An open-source web application security scanner and testing proxy.',type:'tool',pos:[-11,2.5,1],size:.27,parent:'web'},
    {id:'nmap',name:'Nmap',category:'NETWORK TOOL',domain:'Network Discovery',desc:'A network discovery and security auditing tool used to identify hosts and services.',type:'tool',pos:[-1.1,-10,0],size:.27,parent:'network'},
    {id:'nuclei',name:'Nuclei',category:'VULNERABILITY TOOL',domain:'Template-Based Scanning',desc:'A fast, template-based vulnerability scanner for identifying known security issues.',type:'tool',pos:[-4.5,9.2,-1],size:.27,parent:'vuln'},
    {id:'sqlmap',name:'SQLmap',category:'WEB SECURITY TOOL',domain:'SQL Injection Testing',desc:'An open-source tool for automating detection and exploitation of SQL injection in authorized assessments.',type:'tool',pos:[-11,-2.7,-1],size:.27,parent:'sqli'},
    {id:'aistudio',name:'Google AI Studio',category:'AI TOOL',domain:'AI Development & Experimentation',desc:'A workspace for experimenting with Gemini models and building generative AI prototypes.',type:'tool',pos:[7.3,-8.4,-1],size:.27,parent:'ai'},
    {id:'notebooklm',name:'NotebookLM',category:'AI RESEARCH TOOL',domain:'Research & Knowledge',desc:'An AI-powered research assistant that helps organize and explore information from supplied sources.',type:'tool',pos:[3.1,-9.3,1],size:.27,parent:'ai'},
    {id:'googlecyber',name:'Google Cybersecurity',category:'CERTIFICATION',domain:'Cybersecurity Learning',desc:'Google Cybersecurity Professional Certificate — completed learning covering core cybersecurity concepts and practical foundations.',type:'learning',pos:[-4.6,-1.2,-6],size:.34},
    {id:'googleai',name:'Google AI Professional',category:'CERTIFICATION',domain:'AI Learning',desc:'Google AI Professional Certificate — completed learning focused on practical AI skills and workflows.',type:'learning',pos:[2.8,1.2,-7],size:.34},
    {id:'tryhackme',name:'TryHackMe',category:'PRACTICAL LEARNING',domain:'Hands-on Cybersecurity',desc:'A hands-on cybersecurity learning platform used for guided labs and security practice.',type:'learning',pos:[-1.5,1.5,7],size:.34}
  ];
  const edges=[['innominate','web'],['innominate','pentest'],['innominate','osint'],['innominate','forensics'],['innominate','ai'],['innominate','network'],['innominate','research'],['web','webapp'],['pentest','vuln'],['pentest','bug'],['network','netanalysis'],['forensics','investigation'],['ai','llm'],['osint','recon'],['web','sqli'],['osint','shodan'],['osint','sherlock'],['osint','spiderfoot'],['web','burp'],['web','zap'],['network','nmap'],['vuln','nuclei'],['sqli','sqlmap'],['ai','aistudio'],['ai','notebooklm'],['innominate','googlecyber'],['innominate','googleai'],['innominate','tryhackme'],['googlecyber','network'],['googlecyber','pentest'],['googleai','ai'],['tryhackme','pentest'],['tryhackme','web']];
  const byId=new Map(nodes.map(n=>[n.id,n]));
  // Reference-image cyberpunk cube: perspective-corrected top, left and right faces.
  // The per-node palette is applied as a restrained material tint, keeping each node's identity colour.
  const cubeScale=1.72; // Increased every cube uniformly for stronger presence and readability.
  const cubeGeo=new THREE.BoxGeometry(1.18,1.18,1.18);
  const cubeEdgesGeo=new THREE.EdgesGeometry(new THREE.BoxGeometry(1.28,1.28,1.28));
  const cubeFaceLoader=new THREE.TextureLoader();
  const cubeFaceTextures={
    top:cubeFaceLoader.load('assets/tex/top.jpg'),
    left:cubeFaceLoader.load('assets/tex/left.jpg'),
    right:cubeFaceLoader.load('assets/tex/right.jpg')
  };
  Object.values(cubeFaceTextures).forEach(texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(16,maxTextureAnisotropy);texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;texture.wrapS=THREE.ClampToEdgeWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;});
  const edgeMaterials=[];
  const glowCanvas=document.createElement('canvas');glowCanvas.width=128;glowCanvas.height=128;
  const gx=glowCanvas.getContext('2d');const grad=gx.createRadialGradient(64,64,2,64,64,62);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.14,'rgba(255,255,255,.85)');grad.addColorStop(.32,'rgba(255,255,255,.22)');grad.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=grad;gx.fillRect(0,0,128,128);
  const glowTexture=new THREE.CanvasTexture(glowCanvas);
  const nodeObjects=[];
  for(const n of nodes){
    const color=palette[n.type]||palette.secondary;
    const group=new THREE.Group();group.position.set(...n.pos);scene.add(group);n.group=group;n.base=new THREE.Vector3(...n.pos);n.phase=Math.random()*Math.PI*2;
    const faceMaps=[cubeFaceTextures.right,cubeFaceTextures.left,cubeFaceTextures.top,cubeFaceTextures.top,cubeFaceTextures.left,cubeFaceTextures.right];
    const materials=faceMaps.map(map=>new THREE.MeshStandardMaterial({color,map,roughness:.29,metalness:.82,emissive:color,emissiveMap:map,emissiveIntensity:.19}));
    const core=new THREE.Mesh(cubeGeo,materials);core.scale.setScalar(n.size*cubeScale);group.add(core);n.core=core;n.targetGlow=0;n.glowLevel=0;
    // Fine metallic perimeter lines reinforce the heavy-duty cube silhouette without covering its artwork.
    const edgeMat=new THREE.LineBasicMaterial({color:0xd8f3ff,transparent:true,opacity:.76});edgeMaterials.push(edgeMat);
    const edge=new THREE.LineSegments(cubeEdgesGeo,edgeMat);edge.scale.setScalar(n.size*cubeScale);group.add(edge);n.edge=edge;n.edgeMaterial=edgeMat;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color,transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending}));sprite.scale.set(n.size*cubeScale*4.8,n.size*cubeScale*4.8,1);group.add(sprite);n.glow=sprite;
    const label=document.createElement('span');label.className='galaxy-node-label';label.textContent=n.name;label.dataset.node=n.id;document.getElementById('galaxy-label-layer').appendChild(label);n.label=label;
    nodeObjects.push(core);
  }
  // Build a single dynamic line buffer; endpoints are updated with the floating nodes.
  const linePositions=new Float32Array(edges.length*6);const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(linePositions,3));
  const lineMat=new THREE.LineBasicMaterial({color:0xc9e8f7,transparent:true,opacity:.52});const lineSegments=new THREE.LineSegments(lineGeo,lineMat);scene.add(lineSegments);
  // Subtle moving light packets along a subset of edges.
  const packetGeo=new THREE.BufferGeometry();const packetPositions=new Float32Array(18*3);packetGeo.setAttribute('position',new THREE.BufferAttribute(packetPositions,3));const packetMat=new THREE.PointsMaterial({color:0xbfffff,size:.105,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false});const packets=new THREE.Points(packetGeo,packetMat);scene.add(packets);
  // Clear deep-space presentation: no fog, mist banks or nebula haze sprites.
  // Textured golden photosphere with granular convection cells and layered corona.
  const sunCanvas=document.createElement('canvas');sunCanvas.width=512;sunCanvas.height=256;const sunCtx=sunCanvas.getContext('2d');
  const sunGrad=sunCtx.createLinearGradient(0,0,0,256);sunGrad.addColorStop(0,'#a94b19');sunGrad.addColorStop(.22,'#ff9c36');sunGrad.addColorStop(.52,'#ffe6a0');sunGrad.addColorStop(.78,'#ff9b32');sunGrad.addColorStop(1,'#9d3b18');sunCtx.fillStyle=sunGrad;sunCtx.fillRect(0,0,512,256);
  for(let i=0;i<2400;i++){const x=Math.random()*512,y=Math.random()*256,r=1+Math.random()*8;const g=sunCtx.createRadialGradient(x-r*.25,y-r*.25,0,x,y,r);g.addColorStop(0,`rgba(255,${190+Math.floor(Math.random()*65)},${90+Math.floor(Math.random()*90)},.28)`);g.addColorStop(1,'rgba(130,35,8,0)');sunCtx.fillStyle=g;sunCtx.beginPath();sunCtx.arc(x,y,r,0,Math.PI*2);sunCtx.fill();}
  // Broader convection granules and faint active-region spots add a more solar, less flat photosphere.
  for(let i=0;i<420;i++){const x=Math.random()*512,y=Math.random()*256,r=3+Math.random()*13;const g=sunCtx.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r);g.addColorStop(0,`rgba(255,${175+Math.floor(Math.random()*70)},${70+Math.floor(Math.random()*100)},.24)`);g.addColorStop(.62,'rgba(255,145,45,.11)');g.addColorStop(1,'rgba(110,28,8,0)');sunCtx.fillStyle=g;sunCtx.beginPath();sunCtx.arc(x,y,r,0,Math.PI*2);sunCtx.fill();}
  for(let i=0;i<9;i++){const x=35+Math.random()*442,y=30+Math.random()*196,r=3+Math.random()*6;sunCtx.fillStyle='rgba(105,38,18,.22)';sunCtx.beginPath();sunCtx.ellipse(x,y,r*1.5,r,Math.random()*Math.PI,0,Math.PI*2);sunCtx.fill();}
  const sunTexture=new THREE.CanvasTexture(sunCanvas);sunTexture.colorSpace=THREE.SRGBColorSpace;
  const sunGroup=new THREE.Group();sunGroup.position.set(-10.8,7.8,-20);scene.add(sunGroup);
  const sunCore=new THREE.Mesh(new THREE.SphereGeometry(1.42,96,72),new THREE.MeshBasicMaterial({map:sunTexture,color:0xffffff}));sunGroup.add(sunCore);
  const sunCorona=new THREE.Mesh(new THREE.SphereGeometry(1.62,64,48),new THREE.MeshBasicMaterial({color:0xffa04d,transparent:true,opacity:.48,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));sunGroup.add(sunCorona);
  const outerCorona=new THREE.Mesh(new THREE.SphereGeometry(1.88,40,32),new THREE.MeshBasicMaterial({color:0xff6d35,transparent:true,opacity:.14,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));sunGroup.add(outerCorona);
  const sunHalo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:0xffa84d,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));sunHalo.scale.set(16,16,1);sunGroup.add(sunHalo);
  const sunLight=new THREE.PointLight(0xffc16f,220,120);sunLight.position.copy(sunGroup.position);scene.add(sunLight);

  // Restore the two 3D stations at the exact positions occupied by the
  // former station reference images. Each station retains its own local model
  // hierarchy and animation while sharing the universe camera and lighting.

  // Station 1 — realistic modular orbital station from the first supplied source.
  function createUniverseStationOne() {
            function makeCanvas(size) {
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = size;
                return { canvas, ctx: canvas.getContext('2d') };
            }

            /**
             * MLI (Multi-Layer Insulation) — the quilted white beta-cloth blanket
             * that covers real station modules. Produces a colour map + a bump map
             * (the bump map doubles as a roughness map so the seams read as gloss).
             */
            function createMLITextures() {
                const S = 512, cell = 32;
                const { canvas: colorCanvas, ctx: c } = makeCanvas(S);
                const { canvas: bumpCanvas, ctx: b } = makeCanvas(S);

                c.fillStyle = '#e8e5dd';
                c.fillRect(0, 0, S, S);
                b.fillStyle = '#8c8c8c';
                b.fillRect(0, 0, S, S);

                // Quilted padding — each "pillow" gets slight tonal variation
                for (let y = 0; y < S; y += cell) {
                    for (let x = 0; x < S; x += cell) {
                        const v = 0.94 + Math.random() * 0.08;
                        c.fillStyle = `rgb(${(238 * v) | 0},${(235 * v) | 0},${(226 * v) | 0})`;
                        c.fillRect(x, y, cell, cell);

                        // Soft sheen across the pillow
                        const g = c.createLinearGradient(x, y, x + cell, y + cell);
                        g.addColorStop(0.00, 'rgba(255,255,255,0.13)');
                        g.addColorStop(0.45, 'rgba(255,255,255,0.00)');
                        g.addColorStop(1.00, 'rgba(0,0,0,0.07)');
                        c.fillStyle = g;
                        c.fillRect(x, y, cell, cell);

                        const bv = (128 + Math.random() * 44) | 0;
                        b.fillStyle = `rgb(${bv},${bv},${bv})`;
                        b.fillRect(x + 1, y + 1, cell - 2, cell - 2);
                    }
                }

                // Stitched seams
                for (let i = 0; i <= S; i += cell) {
                    c.strokeStyle = 'rgba(128,126,120,0.55)';
                    c.lineWidth = 2;
                    c.beginPath(); c.moveTo(i + 0.5, 0); c.lineTo(i + 0.5, S); c.stroke();
                    c.beginPath(); c.moveTo(0, i + 0.5); c.lineTo(S, i + 0.5); c.stroke();

                    b.strokeStyle = 'rgba(30,30,30,0.95)';
                    b.lineWidth = 3;
                    b.beginPath(); b.moveTo(i + 0.5, 0); b.lineTo(i + 0.5, S); b.stroke();
                    b.beginPath(); b.moveTo(0, i + 0.5); b.lineTo(S, i + 0.5); b.stroke();
                }

                // Micrometeoroid scuffs / thruster soot streaks
                for (let i = 0; i < 70; i++) {
                    const x = Math.random() * S;
                    const y = Math.random() * S;
                    const w = 2 + Math.random() * 9;
                    const h = 18 + Math.random() * 90;
                    const g = c.createLinearGradient(x, y, x, y + h);
                    g.addColorStop(0, 'rgba(118,116,110,0.20)');
                    g.addColorStop(1, 'rgba(118,116,110,0.00)');
                    c.fillStyle = g;
                    c.fillRect(x, y, w, h);
                }

                const map = new THREE.CanvasTexture(colorCanvas);
                map.colorSpace = THREE.SRGBColorSpace;
                map.wrapS = map.wrapT = THREE.RepeatWrapping;
                map.repeat.set(4, 4);
                map.anisotropy = 8;

                const bump = new THREE.CanvasTexture(bumpCanvas);
                bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
                bump.repeat.set(4, 4);
                bump.anisotropy = 8;

                return { map, bump };
            }

            /** Solar array — dark blue-black cells with silver busbars. */
            function createSolarTexture() {
                const S = 512;
                const { canvas, ctx } = makeCanvas(S);
                ctx.fillStyle = '#05080e';
                ctx.fillRect(0, 0, S, S);

                const n = 8, cell = S / n;
                for (let y = 0; y < n; y++) {
                    for (let x = 0; x < n; x++) {
                        const g = ctx.createLinearGradient(x * cell, y * cell, (x + 1) * cell, (y + 1) * cell);
                        g.addColorStop(0, '#102a46');
                        g.addColorStop(1, '#061321');
                        ctx.fillStyle = g;
                        ctx.fillRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);

                        ctx.strokeStyle = 'rgba(96,140,180,0.22)';
                        ctx.lineWidth = 1;
                        for (let i = 1; i < 6; i++) {
                            const yy = y * cell + 2 + ((cell - 4) * i) / 6;
                            ctx.beginPath();
                            ctx.moveTo(x * cell + 3, yy);
                            ctx.lineTo((x + 1) * cell - 3, yy);
                            ctx.stroke();
                        }
                    }
                }

                ctx.strokeStyle = '#8b98a6';
                ctx.lineWidth = 3;
                for (let i = 0; i <= n; i++) {
                    ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, S); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(S, i * cell); ctx.stroke();
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.anisotropy = 8;
                return tex;
            }

            /** Small glowing portholes for the pressurised modules. */
            function createWindowTexture() {
                const S = 512;
                const { canvas, ctx } = makeCanvas(S);
                ctx.fillStyle = '#05070a';
                ctx.fillRect(0, 0, S, S);

                for (let x = 12; x < S - 12; x += 34) {
                    for (let y = 14; y < S - 14; y += 34) {
                        if (Math.random() > 0.35) {
                            const warm = Math.random() > 0.85;
                            ctx.fillStyle = warm ? '#ffd9a0' : '#8fe6ff';
                            ctx.globalAlpha = 0.5 + Math.random() * 0.5;
                            ctx.fillRect(x, y, 16, 9);
                        }
                    }
                }
                ctx.globalAlpha = 1;

                const tex = new THREE.CanvasTexture(canvas);
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(6, 1);
                return tex;
            }

            /** Hexagonal stand-off pattern for the shield / radiator panels. */
            function createHoneycombTexture() {
                const S = 512;
                const { canvas, ctx } = makeCanvas(S);
                ctx.fillStyle = '#9a9a9a';
                ctx.fillRect(0, 0, S, S);
                ctx.strokeStyle = '#3c3c3c';
                ctx.lineWidth = 4;

                const r = 22, h = Math.sqrt(3) * r;
                for (let row = -1; row * h < S + h; row++) {
                    for (let col = -1; col * 3 * r < S + 3 * r; col++) {
                        const cx = col * 3 * r + (row % 2 ? 1.5 * r : 0);
                        const cy = row * h;
                        ctx.beginPath();
                        for (let i = 0; i < 6; i++) {
                            const a = (Math.PI / 3) * i;
                            const px = cx + Math.cos(a) * r;
                            const py = cy + Math.sin(a) * r;
                            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                        }
                        ctx.closePath();
                        ctx.stroke();
                    }
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(8, 8);
                return tex;
            }

            const mli = createMLITextures();
            const solarTex = createSolarTexture();
            const windowTex = createWindowTexture();
            const honeycombTex = createHoneycombTexture();

            // White quilted insulation — the dominant surface of the station
            const matWhiteMLI = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: mli.map,
                bumpMap: mli.bump,
                bumpScale: 0.9,
                roughnessMap: mli.bump,
                metalness: 0.08,
                roughness: 0.68,
                envMapIntensity: 1.05
            });

            // Painted aluminium structural panels
            const matWhitePanel = new THREE.MeshStandardMaterial({
                color: 0xeef0f2,
                bumpMap: mli.bump,
                bumpScale: 0.35,
                metalness: 0.28,
                roughness: 0.42,
                envMapIntensity: 1.25
            });

            // Bare anodised aluminium truss / rings
            const matMetal = new THREE.MeshStandardMaterial({
                color: 0xb7bcc4,
                metalness: 0.95,
                roughness: 0.30,
                envMapIntensity: 1.6
            });

            // Dark composite / anodised black hardware
            const matDarkMetal = new THREE.MeshStandardMaterial({
                color: 0x30343a,
                metalness: 0.85,
                roughness: 0.42,
                envMapIntensity: 1.4
            });

            // Kapton / gold foil thermal blankets
            const matGold = new THREE.MeshStandardMaterial({
                color: 0xc9962f,
                metalness: 1.0,
                roughness: 0.30,
                envMapIntensity: 1.7
            });

            // Radiator / shield surface with a subtle hex stand-off pattern
            const matShield = new THREE.MeshStandardMaterial({
                color: 0xf2f2ef,
                metalness: 0.18,
                roughness: 0.52,
                bumpMap: honeycombTex,
                bumpScale: 0.35,
                envMapIntensity: 1.15
            });

            // Portholes / cupola glass
            const matWindows = new THREE.MeshStandardMaterial({
                color: 0x0a0d12,
                metalness: 0.9,
                roughness: 0.12,
                emissive: 0x2fd8ff,
                emissiveMap: windowTex,
                emissiveIntensity: 1.6,
                envMapIntensity: 1.6
            });

            const matSolar = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: solarTex,
                metalness: 0.6,
                roughness: 0.22,
                emissive: 0x001a33,
                emissiveIntensity: 0.6,
                envMapIntensity: 1.5
            });

            // Neon accents
            const matNeonCyan = new THREE.MeshStandardMaterial({
                color: 0x02181c, emissive: 0x18e8ff, emissiveIntensity: 4.0,
                metalness: 0.2, roughness: 0.35
            });
            const matNeonMagenta = new THREE.MeshStandardMaterial({
                color: 0x1a0214, emissive: 0x00ffef, emissiveIntensity: 3.5,
                metalness: 0.2, roughness: 0.35
            });
            const matNeonWarm = new THREE.MeshStandardMaterial({
                color: 0x1a1002, emissive: 0xffb347, emissiveIntensity: 3.2,
                metalness: 0.2, roughness: 0.35
            });

            const station = new THREE.Group();
            // Added to the universe by the integration wrapper.

            // ---------- 8.1 Central pressurised spine ----------
            const spineGroup = new THREE.Group();
            for (let i = 0; i < 5; i++) {
                const segment = new THREE.Mesh(
                    new THREE.CylinderGeometry(3, 3, 18, 24),
                    matWhiteMLI
                );
                segment.rotation.z = Math.PI / 2;
                segment.position.x = -40 + i * 20;
                segment.castShadow = true;
                segment.receiveShadow = true;
                spineGroup.add(segment);

                // Metal docking collar between modules
                if (i < 4) {
                    const collar = new THREE.Mesh(
                        new THREE.CylinderGeometry(3.45, 3.45, 2.2, 24),
                        matMetal
                    );
                    collar.rotation.z = Math.PI / 2;
                    collar.position.x = -30 + i * 20;
                    collar.castShadow = true;
                    spineGroup.add(collar);

                    const ring = new THREE.Mesh(
                        new THREE.TorusGeometry(3.9, 0.32, 8, 32),
                        matWhitePanel
                    );
                    ring.rotation.y = Math.PI / 2;
                    ring.position.x = -30 + i * 20;
                    ring.castShadow = true;
                    spineGroup.add(ring);
                }
            }

            // Command module with cupola windows
            const cmd = new THREE.Mesh(
                new THREE.CylinderGeometry(5, 5, 20, 24),
                matWindows
            );
            cmd.rotation.z = Math.PI / 2;
            cmd.position.x = -10;
            cmd.castShadow = true;
            cmd.receiveShadow = true;
            spineGroup.add(cmd);

            // White end-caps so the module doesn't read as pure glass
            [-20, 0].forEach(x => {
                const cap = new THREE.Mesh(new THREE.TorusGeometry(5.05, 0.45, 10, 40), matWhitePanel);
                cap.rotation.y = Math.PI / 2;
                cap.position.x = x;
                cap.castShadow = true;
                spineGroup.add(cap);
            });

            // Long neon accent strip running the length of the spine
            const spineNeonTop = new THREE.Mesh(
                new THREE.CylinderGeometry(0.13, 0.13, 100, 8),
                matNeonCyan
            );
            spineNeonTop.rotation.z = Math.PI / 2;
            spineNeonTop.position.set(0, 3.15, 0);
            spineGroup.add(spineNeonTop);

            const spineNeonBottom = new THREE.Mesh(
                new THREE.CylinderGeometry(0.11, 0.11, 100, 8),
                matNeonMagenta
            );
            spineNeonBottom.rotation.z = Math.PI / 2;
            spineNeonBottom.position.set(0, -3.15, 0);
            spineGroup.add(spineNeonBottom);

            station.add(spineGroup);

            // ---------- 8.2 Forward radiation shield / dish ----------
            const shieldGroup = new THREE.Group();
            shieldGroup.position.x = -60;

            const shield = new THREE.Mesh(
                new THREE.CylinderGeometry(35, 35, 3, 64),
                matShield
            );
            shield.rotation.z = Math.PI / 2;
            shield.castShadow = true;
            shield.receiveShadow = true;
            shieldGroup.add(shield);

            const shieldRing = new THREE.Mesh(
                new THREE.TorusGeometry(35, 1.1, 10, 64),
                matMetal
            );
            shieldRing.rotation.y = Math.PI / 2;
            shieldRing.position.x = -1.5;
            shieldRing.castShadow = true;
            shieldGroup.add(shieldRing);

            // Neon rim so the huge white disc picks up a glowing edge
            const shieldNeon = new THREE.Mesh(
                new THREE.TorusGeometry(36.4, 0.22, 8, 96),
                matNeonCyan
            );
            shieldNeon.rotation.y = Math.PI / 2;
            shieldNeon.position.x = -1.5;
            shieldGroup.add(shieldNeon);

            const dish = new THREE.Mesh(
                new THREE.SphereGeometry(20, 40, 20, 0, Math.PI * 2, 0, Math.PI / 3),
                matWhiteMLI
            );
            dish.rotation.z = -Math.PI / 2;
            dish.rotation.x = Math.PI;
            dish.position.x = -4;
            dish.castShadow = true;
            dish.receiveShadow = true;
            shieldGroup.add(dish);

            const spike = new THREE.Mesh(
                new THREE.CylinderGeometry(0.5, 0.1, 15, 8),
                matDarkMetal
            );
            spike.rotation.z = Math.PI / 2;
            spike.position.x = -15;
            spike.castShadow = true;
            shieldGroup.add(spike);

            station.add(shieldGroup);

            // ---------- 8.3 Main gravity ring ----------
            const mainRingGroup = new THREE.Group();
            mainRingGroup.position.x = -20;

            const mainRing = new THREE.Mesh(
                new THREE.TorusGeometry(25, 2.5, 20, 96),
                matWhiteMLI
            );
            mainRing.rotation.y = Math.PI / 2;
            mainRing.castShadow = true;
            mainRing.receiveShadow = true;
            mainRingGroup.add(mainRing);

            const ringWindow = new THREE.Mesh(
                new THREE.TorusGeometry(25, 2.62, 20, 96),
                matWindows
            );
            ringWindow.rotation.y = Math.PI / 2;
            mainRingGroup.add(ringWindow);

            // Neon trim band riding the outer equator of the ring
            const ringNeon = new THREE.Mesh(
                new THREE.TorusGeometry(27.72, 0.16, 8, 128),
                matNeonCyan
            );
            ringNeon.rotation.y = Math.PI / 2;
            mainRingGroup.add(ringNeon);

            for (let i = 0; i < 8; i++) {
                const angle = i * Math.PI / 4;

                const spoke = new THREE.Mesh(
                    new THREE.CylinderGeometry(1.1, 1.1, 25, 12),
                    matWhitePanel
                );
                spoke.rotation.z = Math.PI / 2;
                spoke.position.set(0, Math.cos(angle) * 12.5, Math.sin(angle) * 12.5);
                spoke.rotation.x = -angle;
                spoke.castShadow = true;
                mainRingGroup.add(spoke);

                const greeble = new THREE.Mesh(
                    new THREE.BoxGeometry(5, 2, 2),
                    matWhitePanel
                );
                greeble.position.set(0, Math.cos(angle) * 18, Math.sin(angle) * 18);
                greeble.rotation.x = -angle;
                greeble.castShadow = true;
                greeble.receiveShadow = true;
                mainRingGroup.add(greeble);

                const ant = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.2, 0.2, 6, 6),
                    matDarkMetal
                );
                ant.position.set(0, Math.cos(angle) * 27, Math.sin(angle) * 27);
                ant.rotation.x = -angle;
                mainRingGroup.add(ant);

                // Gold foil blanket on alternating spokes
                if (i % 2 === 0) {
                    const foil = new THREE.Mesh(
                        new THREE.BoxGeometry(3.2, 1.4, 1.4),
                        matGold
                    );
                    foil.position.set(0, Math.cos(angle) * 9, Math.sin(angle) * 9);
                    foil.rotation.x = -angle;
                    foil.castShadow = true;
                    mainRingGroup.add(foil);
                }
            }

            station.add(mainRingGroup);

            // ---------- 8.4 Secondary ring ----------
            const secRingGroup = new THREE.Group();
            secRingGroup.position.x = 5;

            const secRing = new THREE.Mesh(
                new THREE.TorusGeometry(14, 1.5, 20, 96),
                matWhiteMLI
            );
            secRing.rotation.y = Math.PI / 2;
            secRing.castShadow = true;
            secRing.receiveShadow = true;
            secRingGroup.add(secRing);

            const secWindow = new THREE.Mesh(
                new THREE.TorusGeometry(14, 1.6, 20, 96),
                matWindows
            );
            secWindow.rotation.y = Math.PI / 2;
            secRingGroup.add(secWindow);

            const secNeon = new THREE.Mesh(
                new THREE.TorusGeometry(15.62, 0.13, 8, 128),
                matNeonMagenta
            );
            secNeon.rotation.y = Math.PI / 2;
            secRingGroup.add(secNeon);

            for (let i = 0; i < 4; i++) {
                const angle = i * Math.PI / 2;
                const spoke = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.75, 0.75, 14, 12),
                    matMetal
                );
                spoke.rotation.z = Math.PI / 2;
                spoke.position.set(0, Math.cos(angle) * 7, Math.sin(angle) * 7);
                spoke.rotation.x = -angle;
                spoke.castShadow = true;
                secRingGroup.add(spoke);
            }

            station.add(secRingGroup);

            // ---------- 8.5 Solar array wings ----------
            const solarGroup = new THREE.Group();
            solarGroup.position.x = 20;

            for (let i = 0; i < 2; i++) {
                const side = i === 0 ? 1 : -1;

                // Panel stack — three thin panels per wing reads more like a real array
                for (let p = 0; p < 3; p++) {
                    const panel = new THREE.Mesh(
                        new THREE.BoxGeometry(4.6, 0.14, 8),
                        matSolar
                    );
                    panel.position.set(0, side * (11 + p * 5), 0);
                    panel.castShadow = true;
                    panel.receiveShadow = true;
                    solarGroup.add(panel);

                    const frame = new THREE.Mesh(
                        new THREE.BoxGeometry(4.75, 0.22, 8.2),
                        matMetal
                    );
                    frame.position.copy(panel.position);
                    frame.castShadow = true;
                    solarGroup.add(frame);
                }

                // Blanket hinge / tension arm
                const arm = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.45, 0.45, 8, 10),
                    matDarkMetal
                );
                arm.position.set(0, side * 7.5, 0);
                arm.rotation.x = Math.PI / 2;
                arm.castShadow = true;
                solarGroup.add(arm);

                // Mast running through the wing
                const mast = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.28, 0.28, 17, 10),
                    matMetal
                );
                mast.position.set(0, side * 14.5, 0);
                mast.castShadow = true;
                solarGroup.add(mast);

                // Neon edge light on the wing tip
                const tip = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.1, 0.1, 8, 8),
                    matNeonCyan
                );
                tip.position.set(0, side * 23.6, 0);
                tip.rotation.x = Math.PI / 2;
                solarGroup.add(tip);
            }

            // Central alpha rotary joint
            const joint = new THREE.Mesh(
                new THREE.CylinderGeometry(2.2, 2.2, 4, 20),
                matMetal
            );
            joint.rotation.z = Math.PI / 2;
            joint.castShadow = true;
            solarGroup.add(joint);

            station.add(solarGroup);

            // ---------- 8.6 Hydroponic lattice domes ----------
            const domeGroup = new THREE.Group();
            domeGroup.position.x = 50;
            const domeAssemblies = [];

            const domePositions = [
                { x: 0, y: 15, z: 0 }, { x: 0, y: -15, z: 0 },
                { x: 0, y: 0, z: 15 }, { x: 0, y: 0, z: -15 }
            ];

            domePositions.forEach((pos, index) => {
                // Each large sphere is its own animated assembly so its shell,
                // inner habitat, support arm and halo move together naturally.
                const assembly = new THREE.Group();
                assembly.position.set(pos.x, pos.y, pos.z);
                assembly.userData.motionPhase = index * (Math.PI / 2);
                assembly.userData.basePosition = new THREE.Vector3(pos.x, pos.y, pos.z);

                const lattice = new THREE.Mesh(
                    new THREE.SphereGeometry(10, 24, 24),
                    new THREE.MeshStandardMaterial({
                        color: 0xB163FF, emissive: 0x3B1268, emissiveIntensity: 0.42,
                        metalness: 0.48, roughness: 0.28,
                        wireframe: true, transparent: true, opacity: 0.9,
                        envMapIntensity: 1.4
                    })
                );
                lattice.position.set(0, 0, 0);
                lattice.castShadow = true;
                assembly.add(lattice);

                const inner = new THREE.Mesh(
                    new THREE.SphereGeometry(9.1, 32, 32),
                    new THREE.MeshStandardMaterial({
                        color: 0x0a1518, metalness: 0.85, roughness: 0.1,
                        emissive: 0x10EDF5, emissiveIntensity: 0.7,
                        envMapIntensity: 1.5
                    })
                );
                inner.position.set(0, 0, 0);
                inner.receiveShadow = true;
                assembly.add(inner);

                // A small pressure-rated docking collar sits flush against the
                // inward-facing side of each habitat sphere. The structural pipe
                // itself is updated below so it stays physically connected while
                // the four spheres orbit together.
                const anchorCollar = new THREE.Mesh(
                    new THREE.TorusGeometry(1.05, 0.22, 10, 32),
                    matMetal
                );
                anchorCollar.position.set(0, -pos.y * 0.91, -pos.z * 0.91);
                anchorCollar.quaternion.setFromUnitVectors(
                    new THREE.Vector3(0, 0, 1),
                    new THREE.Vector3(0, -pos.y, -pos.z).normalize()
                );
                anchorCollar.castShadow = true;
                assembly.add(anchorCollar);

                // Warm grow-light ring at each dome's base
                const halo = new THREE.Mesh(
                    new THREE.TorusGeometry(5.2, 0.14, 6, 48),
                    matNeonWarm
                );
                halo.position.set(0, 0, 0);
                halo.lookAt(0, 0, 0);
                assembly.add(halo);

                domeGroup.add(assembly);
                domeAssemblies.push(assembly);
            });

            station.add(domeGroup);

            // ---------- 8.6a Habitat sphere structural connections ----------
            // Four brushed-steel support pipes connect each moving habitat sphere
            // to a shared central docking hub. Each pipe is repositioned every
            // frame from the sphere's current orbital position, so no connector
            // appears to float or detach during the shared revolution.
            const habitatSupportGroup = new THREE.Group();
            domeGroup.add(habitatSupportGroup);
            const habitatPipeMaterial = new THREE.MeshStandardMaterial({
                color: 0xdce2e9,
                metalness: 0.94,
                roughness: 0.24,
                envMapIntensity: 1.65
            });
            const habitatClampMaterial = new THREE.MeshStandardMaterial({
                color: 0x59616d,
                metalness: 0.96,
                roughness: 0.3,
                envMapIntensity: 1.5
            });
            const habitatConnectors = domeAssemblies.map(() => {
                const pipe = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.42, 0.42, 1, 16),
                    habitatPipeMaterial
                );
                pipe.castShadow = true;
                pipe.receiveShadow = true;
                habitatSupportGroup.add(pipe);

                const sleeve = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.68, 0.68, 0.85, 16),
                    habitatClampMaterial
                );
                sleeve.castShadow = true;
                habitatSupportGroup.add(sleeve);

                const hubSocket = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.76, 0.76, 0.7, 16),
                    matMetal
                );
                hubSocket.castShadow = true;
                habitatSupportGroup.add(hubSocket);
                return { pipe, sleeve, hubSocket };
            });

            const habitatCentralHub = new THREE.Mesh(
                new THREE.SphereGeometry(2.15, 24, 20),
                matDarkMetal
            );
            habitatCentralHub.castShadow = true;
            habitatCentralHub.receiveShadow = true;
            habitatSupportGroup.add(habitatCentralHub);

            function placeHabitatConnector(mesh, start, end) {
                const direction = new THREE.Vector3().subVectors(end, start);
                const length = direction.length();
                mesh.position.copy(start).add(end).multiplyScalar(0.5);
                mesh.scale.y = Math.max(0.001, length);
                mesh.quaternion.setFromUnitVectors(
                    new THREE.Vector3(0, 1, 0), direction.normalize()
                );
            }

            // ---------- 8.7 Ion propulsion cluster ----------
            const thrusterGroup = new THREE.Group();
            thrusterGroup.position.x = 70;
            const thrusters = [];

            for (let i = 0; i < 4; i++) {
                const angle = (i * Math.PI / 2) + Math.PI / 4;
                const radius = 12;
                const posY = Math.cos(angle) * radius;
                const posZ = Math.sin(angle) * radius;

                const housing = new THREE.Mesh(
                    new THREE.CylinderGeometry(4, 6, 15, 20),
                    matWhitePanel
                );
                housing.rotation.z = -Math.PI / 2;
                housing.position.set(5, posY, posZ);
                housing.castShadow = true;
                housing.receiveShadow = true;
                thrusterGroup.add(housing);

                const nozzle = new THREE.Mesh(
                    new THREE.CylinderGeometry(6, 8, 5, 20, 1, true),
                    matMetal
                );
                nozzle.rotation.z = -Math.PI / 2;
                nozzle.position.set(14, posY, posZ);
                nozzle.castShadow = true;
                thrusterGroup.add(nozzle);

                // Rear-facing thruster glow cores and exhaust plumes are intentionally
                // disabled on Space Station 01 to remove the light projecting behind it.
                // Keep the physical housings and nozzles for the station's structure.
            }

            station.add(thrusterGroup);

            // ---------- 8.8 Greebles / surface detail ----------
            const greebleGroup = new THREE.Group();
            const greebleMats = [matWhitePanel, matWhiteMLI, matMetal, matDarkMetal, matGold];

            for (let i = 0; i < 90; i++) {
                const type = Math.random();
                let geo;
                if (type > 0.7) {
                    geo = new THREE.BoxGeometry(1 + Math.random() * 3, 1 + Math.random() * 2, 1 + Math.random() * 2);
                } else if (type > 0.4) {
                    geo = new THREE.CylinderGeometry(0.5, 0.5, 2 + Math.random() * 5, 10);
                } else {
                    geo = new THREE.SphereGeometry(0.5 + Math.random(), 10, 10);
                }

                const mat = greebleMats[Math.floor(Math.random() * greebleMats.length)];
                const greeble = new THREE.Mesh(geo, mat);

                greeble.position.set(
                    Math.random() * 120 - 50,
                    Math.random() * 12 - 6,
                    Math.random() * 12 - 6
                );
                greeble.rotation.set(
                    Math.random() * Math.PI,
                    Math.random() * Math.PI,
                    Math.random() * Math.PI
                );

                if (geo.type === 'CylinderGeometry') greeble.rotation.z = Math.PI / 2;

                greeble.castShadow = true;
                greeble.receiveShadow = true;
                greebleGroup.add(greeble);
            }
            station.add(greebleGroup);

            // ---------- 8.9 Navigation lights ----------
            const navLights = [];
            for (let i = 0; i < 34; i++) {
                const isRed = i % 4 === 0;
                const mat = new THREE.MeshStandardMaterial({
                    color: isRed ? 0x330000 : 0x002233,
                    emissive: isRed ? 0xff3322 : 0x66eeff,
                    emissiveIntensity: 3.0,
                    metalness: 0.2,
                    roughness: 0.4
                });
                const light = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), mat);
                light.position.set(
                    Math.random() * 130 - 60,
                    Math.random() * 30 - 15,
                    Math.random() * 30 - 15
                );
                station.add(light);
                navLights.push(light);
            }

    const root = new THREE.Group();
    root.add(station);
    root.scale.setScalar(0.055);
    root.rotation.y = Math.PI / 2;
    return {
      root,
      update(time, reducedMotion) {
        const motion = reducedMotion ? 0 : 1;
        mainRingGroup.rotation.x = time * 0.13 * motion;
        secRingGroup.rotation.x = -time * 0.22 * motion;
        solarGroup.rotation.x = Math.sin(time * 0.18) * 0.22 * motion;
        // All four habitat spheres orbit the same central point in one shared
        // direction, like planets orbiting a star. Their spacing stays fixed.
        domeAssemblies.forEach((assembly) => {
          const base = assembly.userData.basePosition;
          const orbitAngle = time * (reducedMotion ? 0 : 0.28);
          const cosOrbit = Math.cos(orbitAngle);
          const sinOrbit = Math.sin(orbitAngle);

          // Rotate each sphere's original Y/Z position around the common X axis.
          // This keeps all four on the same circular orbital path and direction.
          assembly.position.set(
            base.x,
            base.y * cosOrbit - base.z * sinOrbit,
            base.y * sinOrbit + base.z * cosOrbit
          );

          // Keep each sphere's orientation stable: the movement is orbital,
          // not an individual spin around its own axis.
          assembly.rotation.set(0, 0, 0);
        });

        // Keep the four silver-white structural pipes locked to their spheres.
        // Their inner ends terminate at the shared central docking hub.
        domeAssemblies.forEach((assembly, index) => {
          const center = assembly.position;
          const inward = new THREE.Vector3(0, -center.y, -center.z).normalize();
          const sphereAnchor = center.clone().addScaledVector(inward, 9.65);
          const hubAnchor = inward.clone().multiplyScalar(2.2);
          const connector = habitatConnectors[index];
          placeHabitatConnector(connector.pipe, sphereAnchor, hubAnchor);

          const pipeDirection = new THREE.Vector3().subVectors(hubAnchor, sphereAnchor).normalize();
          connector.sleeve.position.copy(sphereAnchor).addScaledVector(pipeDirection, 0.65);
          connector.sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pipeDirection);
          connector.hubSocket.position.copy(hubAnchor).addScaledVector(pipeDirection, -0.35);
          connector.hubSocket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pipeDirection);
        });

        navLights.forEach((light, index) => {
          const blink = Math.sin(time * 3.2 + index * 0.9);
          light.material.emissiveIntensity = reducedMotion ? 1.5 : (blink > 0.75 ? 4.5 : 0.15);
        });
        matNeonCyan.emissiveIntensity = 3.6 + Math.sin(time * 1.6) * 0.5 * motion;
        matNeonMagenta.emissiveIntensity = 3.2 + Math.sin(time * 1.6 + 2.0) * 0.5 * motion;
        station.rotation.z = Math.sin(time * 0.1) * 0.018 * motion;
        station.position.y = Math.sin(time * 0.3) * 0.7 * motion;
      }
    };
  }


  // Station 2 — large orbital platform from the second supplied source.
  function createUniverseStationTwo() {
            function createMLITextures() {
                const S = 1024, cell = 64;

                const colorCanvas = document.createElement('canvas');
                colorCanvas.width = colorCanvas.height = S;
                const c = colorCanvas.getContext('2d');

                const bumpCanvas = document.createElement('canvas');
                bumpCanvas.width = bumpCanvas.height = S;
                const b = bumpCanvas.getContext('2d');

                c.fillStyle = '#e9e6de';
                c.fillRect(0, 0, S, S);
                b.fillStyle = '#8c8c8c';
                b.fillRect(0, 0, S, S);

                // Quilted "pillows"
                for (let y = 0; y < S; y += cell) {
                    for (let x = 0; x < S; x += cell) {
                        const v = 0.94 + Math.random() * 0.08;
                        c.fillStyle = `rgb(${(238 * v) | 0},${(235 * v) | 0},${(226 * v) | 0})`;
                        c.fillRect(x, y, cell, cell);

                        const g = c.createLinearGradient(x, y, x + cell, y + cell);
                        g.addColorStop(0.00, 'rgba(255,255,255,0.14)');
                        g.addColorStop(0.45, 'rgba(255,255,255,0.00)');
                        g.addColorStop(1.00, 'rgba(0,0,0,0.06)');
                        c.fillStyle = g;
                        c.fillRect(x, y, cell, cell);

                        const bv = (128 + Math.random() * 42) | 0;
                        b.fillStyle = `rgb(${bv},${bv},${bv})`;
                        b.fillRect(x + 2, y + 2, cell - 4, cell - 4);
                    }
                }

                // Stitched seams
                for (let i = 0; i <= S; i += cell) {
                    c.strokeStyle = 'rgba(128,126,120,0.55)';
                    c.lineWidth = 2;
                    c.beginPath(); c.moveTo(i + 0.5, 0); c.lineTo(i + 0.5, S); c.stroke();
                    c.beginPath(); c.moveTo(0, i + 0.5); c.lineTo(S, i + 0.5); c.stroke();

                    b.strokeStyle = 'rgba(30,30,30,0.95)';
                    b.lineWidth = 3;
                    b.beginPath(); b.moveTo(i + 0.5, 0); b.lineTo(i + 0.5, S); b.stroke();
                    b.beginPath(); b.moveTo(0, i + 0.5); b.lineTo(S, i + 0.5); b.stroke();
                }

                // Micrometeoroid scuffs / thruster soot streaks
                for (let i = 0; i < 120; i++) {
                    const x = Math.random() * S;
                    const y = Math.random() * S;
                    const w = 2 + Math.random() * 10;
                    const h = 22 + Math.random() * 110;
                    const g = c.createLinearGradient(x, y, x, y + h);
                    g.addColorStop(0, 'rgba(118,116,110,0.18)');
                    g.addColorStop(1, 'rgba(118,116,110,0.00)');
                    c.fillStyle = g;
                    c.fillRect(x, y, w, h);
                }

                const map = new THREE.CanvasTexture(colorCanvas);
                map.colorSpace = THREE.SRGBColorSpace;
                map.wrapS = map.wrapT = THREE.RepeatWrapping;
                map.repeat.set(4, 4);
                map.anisotropy = 8;

                const bump = new THREE.CanvasTexture(bumpCanvas);
                bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
                bump.repeat.set(4, 4);
                bump.anisotropy = 8;

                return { map, bump };
            }

            /** Solar array — dark navy-black cells with silver busbars. */
            function createSolarTexture() {
                const canvas = document.createElement('canvas');
                canvas.width = 512;
                canvas.height = 512;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = '#05080e';
                ctx.fillRect(0, 0, 512, 512);

                const n = 8, cell = 512 / n;
                for (let y = 0; y < n; y++) {
                    for (let x = 0; x < n; x++) {
                        const g = ctx.createLinearGradient(x * cell, y * cell, (x + 1) * cell, (y + 1) * cell);
                        g.addColorStop(0, '#102a46');
                        g.addColorStop(1, '#061321');
                        ctx.fillStyle = g;
                        ctx.fillRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);

                        ctx.strokeStyle = 'rgba(96,140,180,0.22)';
                        ctx.lineWidth = 1;
                        for (let i = 1; i < 6; i++) {
                            const yy = y * cell + 2 + ((cell - 4) * i) / 6;
                            ctx.beginPath();
                            ctx.moveTo(x * cell + 3, yy);
                            ctx.lineTo((x + 1) * cell - 3, yy);
                            ctx.stroke();
                        }
                    }
                }

                ctx.strokeStyle = '#8b98a6';
                ctx.lineWidth = 3;
                for (let i = 0; i <= n; i++) {
                    ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, 512); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(512, i * cell); ctx.stroke();
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.anisotropy = 8;
                return tex;
            }

            /** Small warm portholes for pressurised modules / cupola. */
            function createWindowTexture() {
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 512;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#05070a';
                ctx.fillRect(0, 0, 512, 512);

                for (let x = 12; x < 500; x += 34) {
                    for (let y = 14; y < 498; y += 34) {
                        if (Math.random() > 0.35) {
                            const warm = Math.random() > 0.85;
                            ctx.fillStyle = warm ? '#ffd9a0' : '#8fe6ff';
                            ctx.globalAlpha = 0.5 + Math.random() * 0.5;
                            ctx.fillRect(x, y, 16, 9);
                        }
                    }
                }
                ctx.globalAlpha = 1;

                const tex = new THREE.CanvasTexture(canvas);
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(4, 1);
                return tex;
            }

            /** Hex stand-off pattern for radiator / shield panels. */
            function createHoneycombTexture() {
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 512;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#9a9a9a';
                ctx.fillRect(0, 0, 512, 512);
                ctx.strokeStyle = '#3c3c3c';
                ctx.lineWidth = 4;

                const r = 22, h = Math.sqrt(3) * r;
                for (let row = -1; row * h < 512 + h; row++) {
                    for (let col = -1; col * 3 * r < 512 + 3 * r; col++) {
                        const cx = col * 3 * r + (row % 2 ? 1.5 * r : 0);
                        const cy = row * h;
                        ctx.beginPath();
                        for (let i = 0; i < 6; i++) {
                            const a = (Math.PI / 3) * i;
                            const px = cx + Math.cos(a) * r;
                            const py = cy + Math.sin(a) * r;
                            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                        }
                        ctx.closePath();
                        ctx.stroke();
                    }
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(8, 8);
                return tex;
            }

            const mli = createMLITextures();
            const solarTexture = createSolarTexture();
            const windowTexture = createWindowTexture();
            const honeycombTexture = createHoneycombTexture();

            /* ============================================================
               8. MATERIALS
               ============================================================ */
            const materials = {
                // White quilted insulation — the dominant surface
                hullWhite: new THREE.MeshStandardMaterial({
                    color: 0xffffff,
                    map: mli.map,
                    bumpMap: mli.bump,
                    bumpScale: 0.9,
                    roughnessMap: mli.bump,
                    metalness: 0.1,
                    roughness: 0.68,
                    envMapIntensity: 1.05
                }),
                // Painted aluminium panels
                hullPanel: new THREE.MeshStandardMaterial({
                    color: 0xeef0f2,
                    bumpMap: mli.bump,
                    bumpScale: 0.3,
                    metalness: 0.28,
                    roughness: 0.42,
                    envMapIntensity: 1.25
                }),
                // Grey structural panels
                hullGrey: new THREE.MeshStandardMaterial({
                    color: 0xbfc4ca,
                    bumpMap: mli.bump,
                    bumpScale: 0.35,
                    metalness: 0.45,
                    roughness: 0.5,
                    envMapIntensity: 1.2
                }),
                // Dark composite hardware
                hullDark: new THREE.MeshStandardMaterial({
                    color: 0x30343a,
                    metalness: 0.85,
                    roughness: 0.42,
                    envMapIntensity: 1.4
                }),
                // Bare anodised aluminium
                metalSilver: new THREE.MeshStandardMaterial({
                    color: 0xb7bcc4,
                    metalness: 0.95,
                    roughness: 0.3,
                    envMapIntensity: 1.6
                }),
                // Kapton gold thermal blanket
                goldFoil: new THREE.MeshStandardMaterial({
                    color: 0xc9962f,
                    metalness: 1.0,
                    roughness: 0.3,
                    envMapIntensity: 1.7
                }),
                // Shield / radiator panel with hex stand-off
                shield: new THREE.MeshStandardMaterial({
                    color: 0xf2f2ef,
                    metalness: 0.18,
                    roughness: 0.52,
                    bumpMap: honeycombTexture,
                    bumpScale: 0.35,
                    envMapIntensity: 1.15
                }),

                // ---- Neon accents ----
                powerCyan: new THREE.MeshStandardMaterial({
                    color: 0x02181c, emissive: 0x18e8ff, emissiveIntensity: 3.2,
                    metalness: 0.2, roughness: 0.35
                }),
                coolingBlue: new THREE.MeshStandardMaterial({
                    color: 0x02101c, emissive: 0x3fa8ff, emissiveIntensity: 2.6,
                    metalness: 0.2, roughness: 0.35
                }),
                stressRed: new THREE.MeshStandardMaterial({
                    color: 0x1c0202, emissive: 0xff3322, emissiveIntensity: 2.4,
                    metalness: 0.2, roughness: 0.35
                }),
                ceilingGreen: new THREE.MeshStandardMaterial({
                    color: 0x02180c, emissive: 0x33ff88, emissiveIntensity: 2.2,
                    metalness: 0.2, roughness: 0.35
                }),
                neonMagenta: new THREE.MeshStandardMaterial({
                    color: 0x1a0214, emissive: 0x00ffef, emissiveIntensity: 2.8,
                    metalness: 0.2, roughness: 0.35
                }),

                // Solar array
                solarPanel: new THREE.MeshStandardMaterial({
                    map: solarTexture,
                    color: 0xffffff,
                    metalness: 0.6,
                    roughness: 0.22,
                    emissive: 0x001a33,
                    emissiveIntensity: 0.6,
                    envMapIntensity: 1.5
                }),

                // Cupola / porthole glass
                windows: new THREE.MeshStandardMaterial({
                    color: 0x0a0d12,
                    metalness: 0.9,
                    roughness: 0.12,
                    emissive: 0x2fd8ff,
                    emissiveMap: windowTexture,
                    emissiveIntensity: 1.6,
                    envMapIntensity: 1.6
                })
            };

            const station = new THREE.Group();
            // Added to the universe by the integration wrapper.

            // Utility: instanced greebles wrapped around a cylinder
            function addGreebles(parent, count, radius, length, mat, mat2) {
                const geo = new THREE.BoxGeometry(1, 1, 1);
                const mesh = new THREE.InstancedMesh(geo, mat, Math.floor(count / 2));
                const mesh2 = new THREE.InstancedMesh(geo, mat2, Math.floor(count / 2));
                const dummy = new THREE.Object3D();

                for (let i = 0; i < count; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const y = (Math.random() - 0.5) * length;
                    dummy.position.set(
                        Math.cos(angle) * (radius + 0.4),
                        y,
                        Math.sin(angle) * (radius + 0.4)
                    );
                    dummy.rotation.set(Math.random() * Math.PI, angle, Math.random() * Math.PI);
                    const s = Math.random() * 1.4 + 0.5;
                    dummy.scale.set(s, s, s + Math.random() * 2);
                    dummy.updateMatrix();

                    if (i % 2 === 0) mesh.setMatrixAt(i / 2, dummy.matrix);
                    else mesh2.setMatrixAt(Math.floor(i / 2), dummy.matrix);
                }

                mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
                mesh2.castShadow = true; mesh2.receiveShadow = true; parent.add(mesh2);
            }

            // ---------------------------------------------------------
            // 9.1 Core Body
            // ---------------------------------------------------------
            const coreGroup = new THREE.Group();
            station.add(coreGroup);

            const spine = new THREE.Mesh(
                new THREE.CylinderGeometry(5, 5, 140, 32),
                materials.hullWhite
            );
            spine.castShadow = true;
            spine.receiveShadow = true;
            coreGroup.add(spine);

            addGreebles(coreGroup, 300, 5, 140, materials.hullGrey, materials.goldFoil);

            // Long neon accent strips running the length of the spine
            const spineNeonCyan = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.12, 138, 8),
                materials.powerCyan
            );
            spineNeonCyan.position.set(5.06, 0, 0);
            coreGroup.add(spineNeonCyan);

            const spineNeonMagenta = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.12, 138, 8),
                materials.neonMagenta
            );
            spineNeonMagenta.position.set(-5.06, 0, 0);
            coreGroup.add(spineNeonMagenta);

            const hub = new THREE.Mesh(
                new THREE.CylinderGeometry(14, 14, 40, 32),
                materials.hullPanel
            );
            hub.castShadow = true;
            hub.receiveShadow = true;
            coreGroup.add(hub);

            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                let mat = materials.powerCyan;
                if (i % 3 === 0) mat = materials.coolingBlue;
                if (i % 5 === 0) mat = materials.stressRed;

                const conduit = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.4, 0.4, 40, 8),
                    mat
                );
                conduit.position.set(Math.cos(angle) * 14.5, 0, Math.sin(angle) * 14.5);
                conduit.castShadow = true;
                coreGroup.add(conduit);
            }

            // Neon trim rings on the hub
            [-18, 18].forEach(y => {
                const trim = new THREE.Mesh(
                    new THREE.TorusGeometry(14.4, 0.18, 8, 64),
                    materials.powerCyan
                );
                trim.rotation.x = Math.PI / 2;
                trim.position.y = y;
                coreGroup.add(trim);
            });

            // Nose / docking port
            const noseGroup = new THREE.Group();
            noseGroup.position.y = 70;
            coreGroup.add(noseGroup);

            const noseBase = new THREE.Mesh(
                new THREE.CylinderGeometry(8, 10, 20, 24),
                materials.hullWhite
            );
            noseBase.castShadow = true;
            noseBase.receiveShadow = true;
            noseGroup.add(noseBase);

            const dockingPort = new THREE.Mesh(
                new THREE.CylinderGeometry(4, 4, 8, 16),
                materials.hullDark
            );
            dockingPort.position.y = 14;
            dockingPort.castShadow = true;
            noseGroup.add(dockingPort);

            const dockGlow = new THREE.Mesh(
                new THREE.TorusGeometry(4.5, 0.4, 10, 40),
                materials.powerCyan
            );
            dockGlow.position.y = 14;
            dockGlow.rotation.x = Math.PI / 2;
            noseGroup.add(dockGlow);

            // Cupola windows on the nose
            const cupola = new THREE.Mesh(
                new THREE.CylinderGeometry(8.05, 8.05, 6, 24),
                materials.windows
            );
            cupola.position.y = -6;
            noseGroup.add(cupola);

            // ---------------------------------------------------------
            // 9.2 Forward Particle Accelerator Coil Assembly
            // ---------------------------------------------------------
            const acceleratorGroup = new THREE.Group();
            acceleratorGroup.position.y = 90;
            coreGroup.add(acceleratorGroup);

            for (let i = 0; i < 6; i++) {
                const coil = new THREE.Mesh(
                    new THREE.TorusGeometry(6 + i * 0.5, 2, 20, 48),
                    materials.metalSilver
                );
                coil.rotation.x = Math.PI / 2;
                coil.position.y = i * 4;
                coil.castShadow = true;
                coil.receiveShadow = true;
                acceleratorGroup.add(coil);

                const glowRing = new THREE.Mesh(
                    new THREE.TorusGeometry(5, 0.28, 8, 48),
                    materials.powerCyan
                );
                glowRing.rotation.x = Math.PI / 2;
                glowRing.position.y = i * 4 + 2;
                acceleratorGroup.add(glowRing);
            }

            const energyCore = new THREE.Mesh(
                new THREE.CylinderGeometry(3, 3, 24, 20),
                materials.powerCyan
            );
            energyCore.position.y = 10;
            acceleratorGroup.add(energyCore);

            // ---------------------------------------------------------
            // 9.3 Gravity Rings
            // ---------------------------------------------------------
            const ringGroupFront = new THREE.Group();
            const ringGroupRear = new THREE.Group();
            ringGroupFront.position.y = 20;
            ringGroupRear.position.y = -35;
            station.add(ringGroupFront, ringGroupRear);

            function createGravityRing() {
                const group = new THREE.Group();

                const ring = new THREE.Mesh(
                    new THREE.TorusGeometry(45, 3.5, 28, 128),
                    materials.hullWhite
                );
                ring.rotation.x = Math.PI / 2;
                ring.castShadow = true;
                ring.receiveShadow = true;
                group.add(ring);

                // Portholes / living deck band
                const windowBand = new THREE.Mesh(
                    new THREE.TorusGeometry(45, 3.62, 28, 128),
                    materials.windows
                );
                windowBand.rotation.x = Math.PI / 2;
                group.add(windowBand);

                // Neon trim ring on the outer equator
                const neonTrim = new THREE.Mesh(
                    new THREE.TorusGeometry(48.65, 0.18, 8, 160),
                    materials.powerCyan
                );
                neonTrim.rotation.x = Math.PI / 2;
                group.add(neonTrim);

                const neonTrim2 = new THREE.Mesh(
                    new THREE.TorusGeometry(41.4, 0.14, 8, 160),
                    materials.neonMagenta
                );
                neonTrim2.rotation.x = Math.PI / 2;
                group.add(neonTrim2);

                for (let i = 0; i < 24; i++) {
                    const angle = (i / 24) * Math.PI * 2;
                    const plate = new THREE.Mesh(
                        new THREE.BoxGeometry(6, 7, 12),
                        materials.hullPanel
                    );
                    plate.position.set(Math.cos(angle) * 45, 0, Math.sin(angle) * 45);
                    plate.rotation.y = -angle;
                    plate.castShadow = true;
                    plate.receiveShadow = true;
                    group.add(plate);

                    if (i % 4 === 0) {
                        const glow = new THREE.Mesh(
                            new THREE.SphereGeometry(0.9, 10, 10),
                            materials.stressRed
                        );
                        glow.position.set(Math.cos(angle) * 48.6, 0, Math.sin(angle) * 48.6);
                        group.add(glow);
                    }
                }

                for (let i = 0; i < 6; i++) {
                    const angle = (i / 6) * Math.PI * 2;

                    const strut = new THREE.Mesh(
                        new THREE.CylinderGeometry(2, 2, 45, 12),
                        materials.metalSilver
                    );
                    strut.position.set(Math.cos(angle) * 22.5, 0, Math.sin(angle) * 22.5);
                    strut.rotation.z = Math.PI / 2;
                    strut.rotation.y = -angle;
                    strut.castShadow = true;
                    group.add(strut);

                    const pipe = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.45, 0.45, 45, 8),
                        materials.coolingBlue
                    );
                    pipe.position.set(Math.cos(angle) * 22.5, 1.5, Math.sin(angle) * 22.5);
                    pipe.rotation.z = Math.PI / 2;
                    pipe.rotation.y = -angle;
                    group.add(pipe);
                }

                // Ring thrusters
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;

                    const thrusterBody = new THREE.Mesh(
                        new THREE.CylinderGeometry(2.5, 3, 8, 12),
                        materials.hullDark
                    );
                    thrusterBody.position.set(Math.cos(angle) * 48, 0, Math.sin(angle) * 48);
                    thrusterBody.rotation.x = Math.PI / 2;
                    thrusterBody.castShadow = true;
                    group.add(thrusterBody);

                    const thrusterGlow = new THREE.Mesh(
                        new THREE.CircleGeometry(2.4, 16),
                        new THREE.MeshBasicMaterial({
                            color: 0x9ff6ff, side: THREE.DoubleSide,
                            transparent: true, opacity: 0.9
                        })
                    );
                    thrusterGlow.position.set(Math.cos(angle) * 52, 0, Math.sin(angle) * 52);
                    thrusterGlow.rotation.x = -Math.PI / 2;
                    group.add(thrusterGlow);
                }

                return group;
            }

            ringGroupFront.add(createGravityRing());
            ringGroupRear.add(createGravityRing());

            // ---------------------------------------------------------
            // 9.4 Solar Arrays
            // ---------------------------------------------------------
            const solarArrayGroup = new THREE.Group();
            station.add(solarArrayGroup);

            function createSolarWing(direction) {
                const wing = new THREE.Group();

                const truss = new THREE.Mesh(
                    new THREE.BoxGeometry(120, 4, 6),
                    materials.metalSilver
                );
                truss.position.x = direction * 60;
                truss.castShadow = true;
                truss.receiveShadow = true;
                wing.add(truss);

                for (let i = 0; i < 10; i++) {
                    const brace = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.45, 0.45, 15, 8),
                        materials.hullPanel
                    );
                    brace.position.set(direction * (10 + i * 12), 0, 0);
                    brace.rotation.x = Math.PI / 4;
                    brace.castShadow = true;
                    wing.add(brace);

                    const brace2 = brace.clone();
                    brace2.rotation.x = -Math.PI / 4;
                    wing.add(brace2);
                }

                const panelGeo = new THREE.BoxGeometry(22, 0.5, 40);
                const panelCount = 4;
                const instancedPanels = new THREE.InstancedMesh(panelGeo, materials.solarPanel, panelCount);
                instancedPanels.castShadow = true;
                instancedPanels.receiveShadow = true;

                const dummy = new THREE.Object3D();
                for (let i = 0; i < panelCount; i++) {
                    dummy.position.set(direction * (25 + i * 25), 0, 0);
                    dummy.updateMatrix();
                    instancedPanels.setMatrixAt(i, dummy.matrix);

                    const frame = new THREE.Mesh(
                        new THREE.BoxGeometry(24, 1, 42),
                        materials.hullPanel
                    );
                    frame.position.set(direction * (25 + i * 25), 0, 0);
                    frame.castShadow = true;
                    wing.add(frame);
                }
                wing.add(instancedPanels);

                const mainConduit = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.9, 0.9, 60, 10),
                    materials.powerCyan
                );
                mainConduit.rotation.z = Math.PI / 2;
                mainConduit.position.set(direction * 30, 3, 0);
                wing.add(mainConduit);

                return wing;
            }

            solarArrayGroup.add(createSolarWing(1));
            solarArrayGroup.add(createSolarWing(-1));

            // Alpha rotary joint
            const alphaJoint = new THREE.Mesh(
                new THREE.CylinderGeometry(2.4, 2.4, 6, 20),
                materials.metalSilver
            );
            alphaJoint.rotation.z = Math.PI / 2;
            alphaJoint.castShadow = true;
            solarArrayGroup.add(alphaJoint);

            // ---------------------------------------------------------
            // 9.5 Rear Boom + Sensor Array
            // ---------------------------------------------------------
            const rearBoomGroup = new THREE.Group();
            rearBoomGroup.position.y = -75;
            station.add(rearBoomGroup);

            const boom = new THREE.Mesh(
                new THREE.CylinderGeometry(3, 1.5, 50, 20),
                materials.hullWhite
            );
            boom.position.y = -25;
            boom.castShadow = true;
            boom.receiveShadow = true;
            rearBoomGroup.add(boom);

            addGreebles(rearBoomGroup, 100, 2, 50, materials.hullGrey, materials.goldFoil);

            const arrayHeadGroup = new THREE.Group();
            arrayHeadGroup.position.y = -50;
            rearBoomGroup.add(arrayHeadGroup);

            const arrayCore = new THREE.Mesh(
                new THREE.SphereGeometry(6, 32, 32),
                materials.hullDark
            );
            arrayCore.castShadow = true;
            arrayHeadGroup.add(arrayCore);

            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;

                const arm = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.8, 0.8, 15, 10),
                    materials.metalSilver
                );
                arm.position.set(Math.cos(angle) * 8, Math.sin(angle) * 8, 0);
                arm.rotation.z = angle;
                arm.castShadow = true;
                arrayHeadGroup.add(arm);

                const sensor = new THREE.Mesh(
                    new THREE.SphereGeometry(2, 20, 20),
                    materials.coolingBlue
                );
                sensor.position.set(Math.cos(angle) * 15, Math.sin(angle) * 15, 0);
                arrayHeadGroup.add(sensor);

                const antenna = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.18, 0.18, 10, 6),
                    materials.ceilingGreen
                );
                antenna.position.set(Math.cos(angle) * 15, Math.sin(angle) * 15, 5);
                arrayHeadGroup.add(antenna);
            }

            // ---------------------------------------------------------
            // 9.6 Navigation lights
            // ---------------------------------------------------------
            const navLights = [];
            for (let i = 0; i < 18; i++) {
                const isRed = i % 4 === 0;
                const mat = new THREE.MeshStandardMaterial({
                    color: isRed ? 0x330000 : 0x002233,
                    emissive: isRed ? 0xff3322 : 0x66eeff,
                    emissiveIntensity: 3.0,
                    metalness: 0.2, roughness: 0.4
                });
                const light = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 12), mat);
                const angle = Math.random() * Math.PI * 2;
                light.position.set(
                    Math.cos(angle) * 15,
                    (Math.random() - 0.5) * 120,
                    Math.sin(angle) * 15
                );
                coreGroup.add(light);
                navLights.push(light);
            }

    const root = new THREE.Group();
    root.add(station);
    root.scale.setScalar(0.043);
    root.rotation.x = Math.PI / 2;
    return {
      root,
      update(time, reducedMotion) {
        const motion = reducedMotion ? 0 : 1;
        ringGroupFront.rotation.y = time * 0.18 * motion;
        ringGroupRear.rotation.y = -time * 0.18 * motion;
        solarArrayGroup.rotation.x = Math.sin(time * 0.4) * 0.15 * motion;
        navLights.forEach((light, index) => {
          const blink = Math.sin(time * 4 + index * 1.5);
          light.material.emissiveIntensity = reducedMotion ? 1.5 : (blink > 0.7 ? 4.5 : 0.15);
        });
        materials.powerCyan.emissiveIntensity = 3.0 + Math.sin(time * 1.4) * 0.4 * motion;
        materials.neonMagenta.emissiveIntensity = 2.6 + Math.sin(time * 1.4 + 2.0) * 0.4 * motion;
        station.rotation.z = Math.sin(time * 0.08) * 0.012 * motion;
        station.position.y = Math.sin(time * 0.25) * 0.5 * motion;
      }
    };
  }

  const universeStationOne = createUniverseStationOne();
  universeStationOne.root.position.set(12.8, 7.2, -17);
  scene.add(universeStationOne.root);

  const universeStationTwo = createUniverseStationTwo();
  universeStationTwo.root.position.set(-13.2, -7.4, -16);
  scene.add(universeStationTwo.root);

  // Invisible, generous hit targets make each detailed station easy to select
  // on both desktop and touch screens without changing its visible geometry.
  const stationHitTargets = [
    { id: 'station-one', name: 'SPACE STATION 01', root: universeStationOne.root, radius: 4.15 },
    { id: 'station-two', name: 'SPACE STATION 02', root: universeStationTwo.root, radius: 4.05 }
  ].map(item => {
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(item.radius, 20, 16),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.copy(item.root.position);
    hit.userData.stationId = item.id;
    scene.add(hit);
    return { ...item, hit };
  });

  // ---------------------------------------------------------------------------
  // MK-108 DRONE: original model/material construction, hosted by this universe.
  // Reuses the existing THREE namespace, scene, renderer and animation loop.
  // ---------------------------------------------------------------------------
    function createHighDetailArmorMaps() {
      const size = 2048;
      const albedoCanvas = document.createElement('canvas');
      albedoCanvas.width = size;
      albedoCanvas.height = size;
      const ctx = albedoCanvas.getContext('2d');

      const bumpCanvas = document.createElement('canvas');
      bumpCanvas.width = size;
      bumpCanvas.height = size;
      const bCtx = bumpCanvas.getContext('2d');

      const roughCanvas = document.createElement('canvas');
      roughCanvas.width = size;
      roughCanvas.height = size;
      const rCtx = roughCanvas.getContext('2d');

      ctx.fillStyle = '#e4e8ee';
      ctx.fillRect(0, 0, size, size);

      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);

      rCtx.fillStyle = '#686868';
      rCtx.fillRect(0, 0, size, size);

      const plates = [
        [24, 24, 960, 620, '#dce1e8', '#5e5e5e'],
        [1008, 24, 1016, 860, '#eceff4', '#505050'],
        [24, 668, 960, 640, '#e1e5ec', '#646464'],
        [1008, 908, 1016, 1116, '#d6dce4', '#707070'],
        [24, 1332, 960, 692, '#e8ecf1', '#565656']
      ];

      plates.forEach(([x, y, w, h, col, roughCol]) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, w, h);

        rCtx.fillStyle = roughCol;
        rCtx.fillRect(x, y, w, h);

        bCtx.strokeStyle = '#b8b8b8';
        bCtx.lineWidth = 4;
        bCtx.strokeRect(x + 3, y + 3, w - 6, h - 6);
      });

      ctx.fillStyle = '#d9823b';
      ctx.fillRect(80, 560, 380, 26);
      ctx.fillRect(1080, 810, 440, 22);

      ctx.fillStyle = '#3c4d63';
      ctx.fillRect(80, 594, 260, 12);
      ctx.fillRect(1080, 840, 320, 12);

      for (let i = 0; i < 6500; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const len = 8 + Math.random() * 44;
        const dark = Math.random() > 0.45;
        ctx.strokeStyle = dark ? 'rgba(55, 68, 84, 0.045)' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 4, y + len);
        ctx.stroke();

        const rv = 85 + Math.floor(Math.random() * 80);
        rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.18)`;
        rCtx.fillRect(x, y, 10, len * 0.6);
      }

      plates.forEach(([x, y, w, h]) => {
        ctx.strokeStyle = '#5f6978';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, w, h);

        bCtx.strokeStyle = '#1e1e1e';
        bCtx.lineWidth = 5;
        bCtx.strokeRect(x, y, w, h);

        for (let rx = x + 24; rx < x + w - 20; rx += 56) {
          [y + 14, y + h - 14].forEach((ry) => {
            ctx.fillStyle = '#4f5866';
            ctx.beginPath();
            ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
            ctx.fill();

            bCtx.fillStyle = '#303030';
            bCtx.beginPath();
            bCtx.arc(rx, ry, 3.5, 0, Math.PI * 2);
            bCtx.fill();
          });
        }
      });

      const map = new THREE.CanvasTexture(albedoCanvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;

      const bumpMap = new THREE.CanvasTexture(bumpCanvas);
      bumpMap.anisotropy = 8;
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

      const roughnessMap = new THREE.CanvasTexture(roughCanvas);
      roughnessMap.anisotropy = 8;
      roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

      return { map, bumpMap, roughnessMap };
    }

    function createPlasmaCoreMaterial() {
      return new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 1.0 },
          uColorCore: { value: new THREE.Color(0xe6ffff) },
          uColorMid: { value: new THREE.Color(0x00f5ff) },
          uColorOuter: { value: new THREE.Color(0x0066ff) }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uIntensity;
          uniform vec3 uColorCore;
          uniform vec3 uColorMid;
          uniform vec3 uColorOuter;
          varying vec2 vUv;

          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float angle = atan(p.y, p.x);

            if (r > 1.0) discard;

            float ring1 = smoothstep(0.075, 0.0, abs(r - 0.34));
            float ring2 = smoothstep(0.065, 0.0, abs(r - 0.62));
            float ring3 = smoothstep(0.055, 0.0, abs(r - 0.84));

            float swirl = 0.88 + 0.12 * sin(angle * 16.0 + uTime * 6.0) * cos(r * 22.0 - uTime * 9.0);
            float pulse = 0.94 + 0.06 * sin(uTime * 11.0 - r * 8.0);
            float coreGlow = exp(-r * 3.1);

            float energy = (coreGlow * 1.25 + ring1 * 1.05 + ring2 * 0.9 + ring3 * 0.65) * swirl * pulse * uIntensity;
            vec3 col = mix(uColorOuter, uColorMid, clamp(energy * 0.85, 0.0, 1.0));
            col = mix(col, uColorCore, clamp(ring1 * 0.9 + coreGlow * 0.95, 0.0, 1.0));

            gl_FragColor = vec4(col * 1.55, clamp(energy, 0.18, 1.0));
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
    }

    function createExhaustPlumeMaterial() {
      return new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 1.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uIntensity;
          varying vec2 vUv;

          void main() {
            float axial = 1.0 - vUv.y;
            float radial = 1.0 - abs(vUv.x - 0.5) * 2.0;
            float wave = 0.90 + 0.10 * sin(vUv.y * 32.0 - uTime * 24.0);
            float shockDiamond = 0.18 * exp(-pow((vUv.y - 0.25) * 9.0, 2.0)) + 0.12 * exp(-pow((vUv.y - 0.55) * 9.0, 2.0));
            float alpha = (pow(axial, 1.65) * pow(max(radial, 0.0), 1.35) * 0.72 + shockDiamond * radial) * wave * uIntensity;
            vec3 col = mix(vec3(0.02, 0.68, 1.0), vec3(0.82, 1.0, 1.0), axial * 0.85 + shockDiamond);
            gl_FragColor = vec4(col * 1.2, clamp(alpha, 0.0, 0.9));
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
    }


    const armorMaps = createHighDetailArmorMaps();

    const matArmorWhite = new THREE.MeshPhysicalMaterial({
      map: armorMaps.map,
      bumpMap: armorMaps.bumpMap,
      bumpScale: 0.018,
      roughnessMap: armorMaps.roughnessMap,
      roughness: 0.38,
      metalness: 0.24,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28
    });

    const matChassisDark = new THREE.MeshStandardMaterial({
      color: 0x222832,
      roughness: 0.34,
      metalness: 0.84
    });

    const matGunmetal = new THREE.MeshStandardMaterial({
      color: 0x3b4452,
      roughness: 0.26,
      metalness: 0.90
    });

    const matChromeTrim = new THREE.MeshStandardMaterial({
      color: 0xc8d2de,
      roughness: 0.16,
      metalness: 0.95
    });

    const matCopper = new THREE.MeshStandardMaterial({
      color: 0xd97e38,
      emissive: 0x2a1002,
      emissiveIntensity: 0.25,
      roughness: 0.24,
      metalness: 0.92
    });

    const matCanopyGlass = new THREE.MeshPhysicalMaterial({
      color: 0x0e4254,
      emissive: 0x031a24,
      roughness: 0.05,
      metalness: 0.08,
      transmission: 0.80,
      transparent: true,
      opacity: 0.90,
      ior: 1.50,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });

    const matCyanEmissive = new THREE.MeshStandardMaterial({
      color: 0x99fbff,
      emissive: 0x00f5ff,
      emissiveIntensity: 2.6,
      roughness: 0.15
    });

    const matNavRed = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      emissive: 0xff2233,
      emissiveIntensity: 2.4,
      roughness: 0.2
    });

    const matNavGreen = new THREE.MeshStandardMaterial({
      color: 0x6bff9e,
      emissive: 0x00ff66,
      emissiveIntensity: 2.4,
      roughness: 0.2
    });

    const plasmaCoreMat = createPlasmaCoreMaterial();
    const exhaustPlumeMat = createExhaustPlumeMaterial();

    const droneRoot = new THREE.Group();
    droneRoot.name = 'MK-108 Interactive Drone';
    droneRoot.scale.setScalar(0.22);
    droneRoot.position.set(0, 1.15, 6.2);
    scene.add(droneRoot);

    const craftRoot = new THREE.Group();
    droneRoot.add(craftRoot);

    const centralHullGroup = new THREE.Group();
    craftRoot.add(centralHullGroup);

    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.35, -0.35);
    hullShape.lineTo(-1.66, 0.26);
    hullShape.lineTo(-0.86, 1.16);
    hullShape.lineTo(0.86, 1.16);
    hullShape.lineTo(1.66, 0.26);
    hullShape.lineTo(1.35, -0.35);
    hullShape.lineTo(0.76, -0.96);
    hullShape.lineTo(-0.76, -0.96);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      steps: 14,
      depth: 4.8,
      bevelEnabled: true,
      bevelThickness: 0.48,
      bevelSize: 0.36,
      bevelSegments: 6
    });
    hullGeo.center();

    const posAttr = hullGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const normZ = (z + 2.88) / 5.76;
      const taper = 0.28 + 0.72 * Math.sin(normZ * Math.PI * 0.72);
      posAttr.setX(i, x * taper);
      posAttr.setY(i, y * (0.42 + 0.58 * taper) + (1.0 - normZ) * 0.32);
    }
    hullGeo.computeVertexNormals();

    const mainCarapace = new THREE.Mesh(hullGeo, matArmorWhite);
    mainCarapace.castShadow = true;
    mainCarapace.receiveShadow = true;
    mainCarapace.position.set(0, 0.2, -0.35);
    centralHullGroup.add(mainCarapace);

    const dorsalRidge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 3.6), matGunmetal);
    dorsalRidge.position.set(0, 1.38, -0.25);
    dorsalRidge.castShadow = true;
    centralHullGroup.add(dorsalRidge);

    for (let v = 0; v < 7; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.18), matCyanEmissive);
      vent.position.set(0, 1.48, 1.15 - v * 0.44);
      centralHullGroup.add(vent);
    }

    const innerCore = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.56, 4.25), matChassisDark);
    innerCore.position.set(0, 0.05, -0.25);
    innerCore.castShadow = true;
    centralHullGroup.add(innerCore);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.22, 0);
    tailShape.lineTo(0.22, 0);
    tailShape.lineTo(0.11, 0.68);
    tailShape.lineTo(-0.11, 0.68);
    tailShape.closePath();

    const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
      steps: 4,
      depth: 3.65,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.07,
      bevelSegments: 4
    });
    const tailBoom = new THREE.Mesh(tailGeo, matArmorWhite);
    tailBoom.rotation.x = -0.14;
    tailBoom.position.set(0, 0.72, -5.22);
    tailBoom.castShadow = true;
    centralHullGroup.add(tailBoom);

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.35, -2.5),
      new THREE.Vector3(0, -0.1, -4.1),
      new THREE.Vector3(0, 0.65, -4.9)
    ]);
    const tailArch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 32, 0.14, 16, false), matGunmetal);
    centralHullGroup.add(tailArch);

    [-1, 1].forEach((side) => {
      const radiatorGroup = new THREE.Group();
      for (let i = 0; i < 18; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.11), matCopper);
        fin.position.set(0, -i * 0.075, -i * 0.068);
        fin.rotation.z = side * 0.35;
        radiatorGroup.add(fin);
      }
      radiatorGroup.position.set(side * 1.48, 0.82, 1.18);
      centralHullGroup.add(radiatorGroup);

      for (let p = 0; p < 3; p++) {
        const pipeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 1.05, 0.25 - p * 0.24, 1.85),
          new THREE.Vector3(side * 1.40, 0.18 - p * 0.24, 1.15),
          new THREE.Vector3(side * 1.25, 0.12 - p * 0.24, 0.35)
        ]);
        const pipeMesh = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 28, 0.058, 16, false), matChromeTrim);
        centralHullGroup.add(pipeMesh);
      }
    });

    const antennaGroup = new THREE.Group();
    const mastBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.45), matGunmetal);
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.024, 1.3, 16), matChromeTrim);
    whip.position.set(0, 0.68, -0.08);
    whip.rotation.x = -0.18;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), matCyanEmissive);
    beacon.position.set(0, 0.18, 0.15);
    antennaGroup.add(mastBase, whip, beacon);
    antennaGroup.position.set(0, 1.42, -1.68);
    centralHullGroup.add(antennaGroup);

    const cockpitGroup = new THREE.Group();
    cockpitGroup.position.set(0, -0.05, 2.25);
    craftRoot.add(cockpitGroup);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.18, 24, 64), matChassisDark);
    collar.rotation.x = 0.22;
    collar.position.set(0, 0.08, -0.15);
    cockpitGroup.add(collar);

    const domeGeo = new THREE.SphereGeometry(1.04, 64, 48);
    domeGeo.scale(0.88, 1.08, 1.15);
    const domeMesh = new THREE.Mesh(domeGeo, matCanopyGlass);
    domeMesh.position.set(0, 0.04, 0.18);
    cockpitGroup.add(domeMesh);

    [-0.42, 0.42].forEach((offsetX) => {
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(offsetX * 0.7, 1.05, -0.1),
        new THREE.Vector3(offsetX * 1.15, 0.55, 0.95),
        new THREE.Vector3(offsetX * 1.05, -0.45, 1.05),
        new THREE.Vector3(offsetX * 0.65, -0.95, 0.1)
      ]);
      const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 36, 0.046, 16, false), matChassisDark);
      cockpitGroup.add(ribMesh);
    });

    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.88, 0.16), matChassisDark);
    seatBack.position.set(0, 0.02, -0.12);
    seatBack.rotation.x = -0.18;
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.18), matGunmetal);
    headrest.position.set(0, 0.52, -0.2);

    const hudPrimary = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.34),
      new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
    );
    hudPrimary.position.set(0, -0.12, 0.68);
    hudPrimary.rotation.x = -0.45;

    const hudSecondary = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.18),
      new THREE.MeshBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    hudSecondary.position.set(0, -0.34, 0.54);
    hudSecondary.rotation.x = -0.85;
    cockpitGroup.add(seatBack, headrest, hudPrimary, hudSecondary);

    const chinCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.08, 32), matArmorWhite);
    chinCone.rotation.x = Math.PI / 2 + 0.08;
    chinCone.position.set(0, -1.02, 0.86);
    chinCone.castShadow = true;
    const chinTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 24), matChromeTrim);
    chinTip.rotation.x = Math.PI / 2 + 0.08;
    chinTip.position.set(0, -1.06, 1.38);
    const chinCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.34, 32), matGunmetal);
    chinCollar.rotation.x = Math.PI / 2;
    chinCollar.position.set(0, -0.98, 0.32);
    cockpitGroup.add(chinCone, chinTip, chinCollar);

    const weaponsGroup = new THREE.Group();
    craftRoot.add(weaponsGroup);

    function createPulseCannon(scale = 1.0) {
      const gun = new THREE.Group();
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 0.26 * scale, 1.25 * scale), matGunmetal);
      const barrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * scale, 0.046 * scale, 1.38 * scale, 20), matChassisDark);
      barrelTop.rotation.x = Math.PI / 2;
      barrelTop.position.set(0, 0.05 * scale, 0.66 * scale);
      const barrelBot = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.036 * scale, 1.18 * scale, 20), matChromeTrim);
      barrelBot.rotation.x = Math.PI / 2;
      barrelBot.position.set(0, -0.06 * scale, 0.56 * scale);
      const tipGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * scale, 0.026 * scale, 0.09 * scale, 16), matCyanEmissive);
      tipGlow.rotation.x = Math.PI / 2;
      tipGlow.position.set(0, 0.05 * scale, 1.35 * scale);
      gun.add(housing, barrelTop, barrelBot, tipGlow);
      return gun;
    }

    const leftCannon = createPulseCannon(0.95);
    leftCannon.position.set(-1.72, 0.92, 1.05);
    const rightCannon = createPulseCannon(0.95);
    rightCannon.position.set(1.72, 0.92, 1.05);
    const ventralCannon = createPulseCannon(1.15);
    ventralCannon.position.set(0, -1.32, 1.45);
    weaponsGroup.add(leftCannon, rightCannon, ventralCannon);

    const aftClusterGroup = new THREE.Group();
    aftClusterGroup.position.set(0, 0.05, -2.55);
    craftRoot.add(aftClusterGroup);

    const aftNozzleOffsets = [
      [-0.68, 0.12, 0, 0.44],
      [0.68, 0.12, 0, 0.44],
      [0, -0.45, -0.15, 0.46]
    ];

    aftNozzleOffsets.forEach(([nx, ny, nz, rad]) => {
      const nozzle = new THREE.Group();
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.15, rad * 0.92, 0.65, 36), matGunmetal);
      shroud.rotation.x = Math.PI / 2;
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.96, 0.045, 16, 36), matCopper);
      innerRing.position.z = -0.32;
      const plasmaDisc = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.95, 36), plasmaCoreMat);
      plasmaDisc.position.z = -0.34;
      const plume = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.85, 2.5, 28, 1, true), exhaustPlumeMat);
      plume.rotation.x = -Math.PI / 2;
      plume.position.z = -1.56;
      nozzle.add(shroud, innerRing, plasmaDisc, plume);
      nozzle.position.set(nx, ny, nz);
      aftClusterGroup.add(nozzle);
    });

    const podAssemblies = [];
    const navLights = [];

    function buildStabilizerFin(isUpper, side) {
      const finShape = new THREE.Shape();
      if (isUpper) {
        finShape.moveTo(0, -0.65);
        finShape.lineTo(0.85, -0.25);
        finShape.lineTo(1.25, 4.65);
        finShape.lineTo(0.68, 4.78);
        finShape.lineTo(-0.18, 0.45);
        finShape.closePath();
      } else {
        finShape.moveTo(0, 0.55);
        finShape.lineTo(0.95, 0.15);
        finShape.lineTo(0.75, -2.55);
        finShape.lineTo(0.28, -2.68);
        finShape.lineTo(-0.35, -0.35);
        finShape.closePath();
      }

      const finGeo = new THREE.ExtrudeGeometry(finShape, {
        steps: 4,
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.08,
        bevelSegments: 4
      });
      finGeo.translate(0, 0, -0.11);

      const finMesh = new THREE.Mesh(finGeo, matArmorWhite);
      finMesh.castShadow = true;
      finMesh.receiveShadow = true;

      const edgeTrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, isUpper ? 4.4 : 2.3, 0.28),
        matChassisDark
      );
      edgeTrim.position.set(isUpper ? 0.32 : 0.05, isUpper ? 2.1 : -1.1, 0);
      edgeTrim.rotation.z = isUpper ? -0.14 : 0.22;

      const navMat = side < 0 ? matNavRed : matNavGreen;
      const tipStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), navMat);
      tipStrobe.position.set(isUpper ? 0.96 : 0.52, isUpper ? 4.68 : -2.58, 0.06);
      navLights.push(tipStrobe);

      const finGroup = new THREE.Group();
      finGroup.add(finMesh, edgeTrim, tipStrobe);
      finGroup.scale.x = side;
      return finGroup;
    }

    function createThrusterPodAssembly(config) {
      const { side, isUpper, rootPos, podPos } = config;
      const assembly = new THREE.Group();
      craftRoot.add(assembly);

      const elbowPos = new THREE.Vector3(
        (rootPos.x + podPos.x) * 0.52,
        (rootPos.y + podPos.y) * 0.5 + (isUpper ? 0.22 : -0.18),
        (rootPos.z + podPos.z) * 0.5 + 0.15
      );

      function buildStrutSegment(pA, pB, radius) {
        const dir = new THREE.Vector3().subVectors(pB, pA);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.1, len, 20), matChassisDark);
        seg.position.copy(mid);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        seg.castShadow = true;
        return seg;
      }

      assembly.add(buildStrutSegment(rootPos, elbowPos, 0.16));
      assembly.add(buildStrutSegment(elbowPos, podPos, 0.15));

      const pistonA = rootPos.clone().add(new THREE.Vector3(0, -0.22, 0.12));
      const pistonB = elbowPos.clone().add(new THREE.Vector3(0, -0.18, 0.12));
      assembly.add(buildStrutSegment(pistonA, pistonB, 0.065));

      const jointDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.36, 28), matGunmetal);
      jointDrum.rotation.x = Math.PI / 2;
      jointDrum.position.copy(elbowPos);
      assembly.add(jointDrum);

      const podPivot = new THREE.Group();
      podPivot.position.copy(podPos);
      assembly.add(podPivot);

      const drumRadius = isUpper ? 0.96 : 0.88;
      const drumLength = 1.45;

      const outerDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(drumRadius, drumRadius, drumLength, 48, 1, true),
        matGunmetal
      );
      outerDrum.rotation.x = Math.PI / 2;
      outerDrum.castShadow = true;
      podPivot.add(outerDrum);

      const cowling = new THREE.Mesh(
        new THREE.TorusGeometry(drumRadius * 0.98, 0.14, 24, 48),
        matArmorWhite
      );
      cowling.position.z = drumLength * 0.46;
      const rearRing = new THREE.Mesh(
        new THREE.TorusGeometry(drumRadius * 0.96, 0.12, 24, 48),
        matChassisDark
      );
      rearRing.position.z = -drumLength * 0.46;
      podPivot.add(cowling, rearRing);

      const copperBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, drumRadius * 1.1, 0.85),
        matCopper
      );
      copperBlock.position.set(side * (drumRadius + 0.08), isUpper ? 0.2 : -0.2, 0);
      podPivot.add(copperBlock);

      const frontCore = new THREE.Mesh(new THREE.CircleGeometry(drumRadius * 0.92, 48), plasmaCoreMat);
      frontCore.position.z = drumLength * 0.44;
      const rearCore = new THREE.Mesh(new THREE.CircleGeometry(drumRadius * 0.92, 48), plasmaCoreMat);
      rearCore.position.z = -drumLength * 0.44;
      podPivot.add(frontCore, rearCore);

      const plumeMesh = new THREE.Mesh(
        new THREE.ConeGeometry(drumRadius * 0.88, isUpper ? 3.5 : 2.9, 32, 1, true),
        exhaustPlumeMat
      );
      plumeMesh.rotation.x = -Math.PI / 2;
      plumeMesh.position.z = -(drumLength * 0.45 + (isUpper ? 1.7 : 1.4));
      podPivot.add(plumeMesh);

      const fin = buildStabilizerFin(isUpper, side);
      fin.position.set(side * (drumRadius * 0.78), isUpper ? 0.15 : -0.15, -0.15);
      fin.rotation.z = side * (isUpper ? -0.16 : 0.24);
      fin.rotation.y = side * -0.12;
      podPivot.add(fin);

      podAssemblies.push({
        pivot: podPivot,
        side,
        isUpper,
        phase: (side > 0 ? 0 : Math.PI * 0.5) + (isUpper ? 0 : Math.PI * 0.25)
      });
    }

    const nacelleConfigs = [
      {
        side: -1,
        isUpper: true,
        rootPos: new THREE.Vector3(-1.35, 0.35, -0.1),
        podPos: new THREE.Vector3(-3.35, 0.95, -0.35)
      },
      {
        side: 1,
        isUpper: true,
        rootPos: new THREE.Vector3(1.35, 0.35, -0.1),
        podPos: new THREE.Vector3(3.35, 0.95, -0.35)
      },
      {
        side: -1,
        isUpper: false,
        rootPos: new THREE.Vector3(-1.15, -0.45, 0.15),
        podPos: new THREE.Vector3(-2.65, -1.25, 0.25)
      },
      {
        side: 1,
        isUpper: false,
        rootPos: new THREE.Vector3(1.15, -0.45, 0.15),
        podPos: new THREE.Vector3(2.65, -1.25, 0.25)
      }
    ];

    nacelleConfigs.forEach(createThrusterPodAssembly);

  const droneLabel = document.createElement('span');
  droneLabel.className = 'galaxy-drone-target-label';
  droneLabel.setAttribute('aria-live', 'polite');
  const droneOverlayLayer = document.getElementById('galaxy-label-layer');
  if (droneOverlayLayer) droneOverlayLayer.appendChild(droneLabel);

  const droneHome = new THREE.Vector3(0, 1.15, 6.2);
  const droneVelocity = new THREE.Vector3();
  const droneDesiredVelocity = new THREE.Vector3();
  const droneDirection = new THREE.Vector3();
  const droneTargetWorld = new THREE.Vector3();
  const droneFollowPoint = new THREE.Vector3();
  const dronePreviousPosition = new THREE.Vector3();
  const droneLabelWorld = new THREE.Vector3();
  const droneForward = new THREE.Vector3(0, 0, 1);
  const droneLookQuaternion = new THREE.Quaternion();

  // Transparent blue targeting beam: it activates when the drone is assigned
  // a cube or space station and follows the drone's forward-facing nose.
  const droneBeamGroup = new THREE.Group();
  droneBeamGroup.name = 'Transparent Blue Drone Beam';
  droneRoot.add(droneBeamGroup);

  // Wide, outward-spreading cone: narrow at the drone's nose and broad at
  // the target so the blue light washes over the whole selected object.
  const beamGeometry = new THREE.CylinderGeometry(0.045, 1.0, 1, 32, 1, true);
  beamGeometry.rotateX(-Math.PI / 2);
  const beamMaterial = new THREE.MeshBasicMaterial({
    color: 0x168cff,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const droneBeam = new THREE.Mesh(beamGeometry, beamMaterial);
  droneBeam.name = 'Soft transparent blue beam';
  droneBeamGroup.add(droneBeam);

  const beamAuraGeometry = new THREE.CylinderGeometry(0.08, 1.38, 1, 32, 1, true);
  beamAuraGeometry.rotateX(-Math.PI / 2);
  const beamAuraMaterial = new THREE.MeshBasicMaterial({
    color: 0x168cff,
    transparent: true,
    opacity: 0.085,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const droneBeamAura = new THREE.Mesh(beamAuraGeometry, beamAuraMaterial);
  droneBeamAura.name = 'Wide transparent blue light aura';
  droneBeamGroup.add(droneBeamAura);

  const beamCoreGeometry = new THREE.CylinderGeometry(0.018, 0.20, 1, 20, 1, true);
  beamCoreGeometry.rotateX(-Math.PI / 2);
  const beamCoreMaterial = new THREE.MeshBasicMaterial({
    color: 0x78caff,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const droneBeamCore = new THREE.Mesh(beamCoreGeometry, beamCoreMaterial);
  droneBeamGroup.add(droneBeamCore);

  const beamImpactMaterial = new THREE.MeshBasicMaterial({
    color: 0x238fff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beamImpact = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), beamImpactMaterial);
  beamImpact.name = 'Blue beam impact glow';
  droneBeamGroup.add(beamImpact);
  const beamImpactLight = new THREE.PointLight(0x238fff, 0, 5.5, 2);
  droneBeamGroup.add(beamImpactLight);
  droneBeamGroup.visible = false;
  const droneBounds = new THREE.Box3();
  const droneSphere = new THREE.Sphere();
  let droneTarget = null;
  // Keep the original label's inline visibility so it can be restored exactly
  // when the visitor changes targets or clears the current selection.
  let droneHiddenOriginalLabel = null;

  function restoreDroneHiddenOriginalLabel(){
    if (!droneHiddenOriginalLabel) return;
    const { element, visibility, ariaHidden } = droneHiddenOriginalLabel;
    if (element) {
      element.style.visibility = visibility;
      if (ariaHidden === null) element.removeAttribute('aria-hidden');
      else element.setAttribute('aria-hidden', ariaHidden);
    }
    droneHiddenOriginalLabel = null;
  }

  function setDroneTarget(target){
    // Always restore the previous object's original label before switching.
    restoreDroneHiddenOriginalLabel();

    if (!target || !target.root || !target.root.parent){
      droneTarget = null;
      droneLabel.textContent = '';
      droneLabel.style.display = 'none';
      return;
    }

    // Hide only the newly selected object's existing label. Its DOM node is
    // retained and its original visibility/ARIA state is restored on exit.
    if (target.label) {
      droneHiddenOriginalLabel = {
        element: target.label,
        visibility: target.label.style.visibility,
        ariaHidden: target.label.getAttribute('aria-hidden')
      };
      target.label.style.visibility = 'hidden';
      target.label.setAttribute('aria-hidden', 'true');
    }

    target.root.updateWorldMatrix(true, true);
    droneBounds.setFromObject(target.root);
    droneBounds.getBoundingSphere(droneSphere);
    droneTarget = {
      root: target.root,
      name: String(target.name || target.root.name || 'Selected Object'),
      kind: target.kind || 'object',
      radius: Number.isFinite(droneSphere.radius) ? droneSphere.radius : 1
    };
    droneLabel.textContent = droneTarget.name.toUpperCase();
    droneLabel.style.display = 'block';
  }

  function updateMK108Drone(dt, elapsed){
    const idleBob = reduced ? 0 : 0.10;
    let destination;
    if (droneTarget && (!droneTarget.root || !droneTarget.root.parent)) setDroneTarget(null);

    if (droneTarget){
      droneTarget.root.updateWorldMatrix(true, true);
      droneTarget.root.getWorldPosition(droneTargetWorld);

      // A gently tilted 3D elliptical reconnaissance orbit. The orbit phase
      // is time-based (rather than reset on selection), so target changes do
      // not introduce angular jumps. Larger stations receive a wider orbit.
      const size = Math.max(0.65, droneTarget.radius);
      const orbitX = THREE.MathUtils.clamp(size * 1.65 + 1.65, 2.35, 6.8);
      const orbitZ = THREE.MathUtils.clamp(size * 1.42 + 1.55, 2.15, 6.1);
      const orbitY = reduced ? 0 : THREE.MathUtils.clamp(size * 0.34 + 0.42, 0.65, 2.15);
      const phase = elapsed * (reduced ? 0 : 0.43);
      const tilt = Math.sin(phase) * orbitY;
      droneFollowPoint.set(
        droneTargetWorld.x + Math.cos(phase) * orbitX,
        droneTargetWorld.y + Math.sin(phase * 1.0 + 0.55) * orbitY + Math.cos(phase) * orbitY * 0.22,
        droneTargetWorld.z + Math.sin(phase) * orbitZ
      );
      // Keep the drone outside the object's bounding sphere with a little
      // extra clearance for its wings and spotlight assembly.
      destination = droneFollowPoint;
    } else {
      droneFollowPoint.copy(droneHome);
      droneFollowPoint.y += Math.sin(elapsed * 0.55) * (reduced ? 0 : 0.035);
      destination = droneFollowPoint;
    }

    // Exponential interpolation provides a smooth, frame-rate-independent
    // transition to a new orbit while retaining a stable orbital trajectory.
    dronePreviousPosition.copy(droneRoot.position);
    const positionEase = 1 - Math.exp(-(droneTarget ? 2.25 : 1.8) * dt);
    droneRoot.position.lerp(destination, positionEase);
    if (dt > 0) {
      droneVelocity.subVectors(droneRoot.position, dronePreviousPosition).divideScalar(dt);
    }

    // MK-108's nose points along local +Z. Turn toward its actual flight/target vector.
    const facing = droneTarget
      ? droneDirection.subVectors(droneTargetWorld, droneRoot.position).normalize()
      : (droneVelocity.lengthSq() > 0.01 ? droneDirection.copy(droneVelocity).normalize() : droneForward);
    droneLookQuaternion.setFromUnitVectors(droneForward, facing);
    droneRoot.quaternion.slerp(droneLookQuaternion, 1 - Math.exp(-3.4 * dt));

    // Aim a translucent blue energy beam from the drone's nose to the selected
    // cube/station. The beam is hidden while the drone is in its idle state.
    if (droneTarget) {
      droneRoot.updateWorldMatrix(true, false);
      const targetInDroneSpace = droneRoot.worldToLocal(droneTargetWorld.clone());
      const impactZ = Math.max(1.7, targetInDroneSpace.z - droneTarget.radius * 0.62);
      const beamLength = Math.max(0.25, impactZ - 1.35);
      const spread = THREE.MathUtils.clamp(droneTarget.radius * 0.52, 0.68, 1.75);
      droneBeamGroup.visible = targetInDroneSpace.z > 1.5;
      droneBeam.position.set(0, 0, 1.35 + beamLength * 0.5);
      droneBeam.scale.set(spread, spread, beamLength);
      droneBeamAura.position.copy(droneBeam.position);
      droneBeamAura.scale.set(spread * 1.75, spread * 1.75, beamLength);
      droneBeamCore.position.copy(droneBeam.position);
      droneBeamCore.scale.set(spread * 0.56, spread * 0.56, beamLength);
      beamImpact.position.set(0, 0, impactZ);
      const impactPulse = reduced ? 1 : 0.92 + 0.08 * Math.sin(elapsed * 4.4);
      beamImpact.scale.set(
        Math.max(1.0, droneTarget.radius * 0.95) * impactPulse,
        Math.max(0.72, droneTarget.radius * 0.72) * impactPulse,
        Math.max(1.0, droneTarget.radius * 0.95) * impactPulse
      );
      beamImpactMaterial.opacity = reduced ? 0.27 : 0.27 + 0.09 * Math.sin(elapsed * 3.8);
      beamImpactLight.position.copy(beamImpact.position);
      beamImpactLight.distance = THREE.MathUtils.clamp(droneTarget.radius * 2.0, 2.2, 4.2);
      beamImpactLight.intensity = reduced ? 0.75 : 0.68 + 0.12 * Math.sin(elapsed * 2.4);
      beamMaterial.opacity = reduced ? 0.19 : 0.19 + 0.05 * Math.sin(elapsed * 3.4);
      beamAuraMaterial.opacity = reduced ? 0.075 : 0.075 + 0.028 * Math.sin(elapsed * 3.1);
      beamCoreMaterial.opacity = reduced ? 0.22 : 0.22 + 0.06 * Math.sin(elapsed * 4.1);
    } else {
      droneBeamGroup.visible = false;
      beamImpactLight.intensity = 0;
    }

    // Keep the supplied craft's own hover, engine and nacelle animation, with a light flight bank.
    craftRoot.position.y = reduced ? 0 : Math.sin(elapsed * 0.62) * 0.035;
    craftRoot.rotation.z = reduced ? 0 : Math.sin(elapsed * 0.48) * 0.006 - THREE.MathUtils.clamp(droneVelocity.x * 0.004, -0.025, 0.025);
    craftRoot.rotation.x = reduced ? 0 : Math.cos(elapsed * 0.42) * 0.004;
    podAssemblies.forEach((pod) => {
      pod.pivot.rotation.x = reduced ? 0 : Math.sin(elapsed * 0.8 + pod.phase) * 0.012;
      pod.pivot.rotation.y = reduced ? 0 : Math.cos(elapsed * 0.72 + pod.phase) * 0.009 * pod.side;
    });
    plasmaCoreMat.uniforms.uTime.value = reduced ? 0 : elapsed;
    exhaustPlumeMat.uniforms.uTime.value = reduced ? 0 : elapsed;
    const strobePulse = reduced ? 1 : 0.82 + 0.38 * Math.sin(elapsed * 4.8);
    beacon.scale.setScalar(strobePulse);
    navLights.forEach((light, idx) => light.scale.setScalar(reduced ? 1 : 0.85 + 0.35 * Math.sin(elapsed * 4.2 + idx)));

    // Camera-facing overlay label tracks the drone in screen space.
    if (droneTarget){
      droneRoot.getWorldPosition(droneLabelWorld);
      droneLabelWorld.y += 1.65;
      droneLabelWorld.project(camera);
      const w = host.clientWidth, h = host.clientHeight;
      const x = (droneLabelWorld.x * 0.5 + 0.5) * w;
      const y = (-droneLabelWorld.y * 0.5 + 0.5) * h;
      const visible = droneLabelWorld.z > -1 && droneLabelWorld.z < 1 && x >= 0 && x <= w && y >= 0 && y <= h;
      droneLabel.style.display = visible ? 'block' : 'none';
      if (visible) droneLabel.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    } else {
      droneLabel.style.display = 'none';
    }
  }

  // ---------------------------------------------------------------------------
  // End MK-108 integration.
  // ---------------------------------------------------------------------------

  // Multi-depth starfield: thousands of fine pinpoints, plus distant coloured suns.
  const starCount=8200,starPositions=new Float32Array(starCount*3);
  for(let i=0;i<starCount;i++){starPositions[i*3]=(Math.random()-.5)*118;starPositions[i*3+1]=(Math.random()-.5)*86;starPositions[i*3+2]=(Math.random()-.5)*92-19;}
  const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
  const starMat=new THREE.PointsMaterial({color:0xe8f3ff,size:.034,transparent:true,opacity:.84,sizeAttenuation:true,depthWrite:false});const stars=new THREE.Points(starGeo,starMat);scene.add(stars);
  const farCount=3600,farPositions=new Float32Array(farCount*3);
  for(let i=0;i<farCount;i++){farPositions[i*3]=(Math.random()-.5)*150;farPositions[i*3+1]=(Math.random()-.5)*108;farPositions[i*3+2]=-48-Math.random()*38;}
  const farGeo=new THREE.BufferGeometry();farGeo.setAttribute('position',new THREE.BufferAttribute(farPositions,3));
  const farStars=new THREE.Points(farGeo,new THREE.PointsMaterial({color:0xb4c9e8,size:.027,transparent:true,opacity:.48,sizeAttenuation:true,depthWrite:false}));scene.add(farStars);
  const brightCount=620,brightPositions=new Float32Array(brightCount*3),brightColors=new Float32Array(brightCount*3);
  const starTints=[new THREE.Color(0xffffff),new THREE.Color(0x9edcff),new THREE.Color(0xffd5a0),new THREE.Color(0xd6b5ff)];
  for(let i=0;i<brightCount;i++){brightPositions[i*3]=(Math.random()-.5)*100;brightPositions[i*3+1]=(Math.random()-.5)*72;brightPositions[i*3+2]=(Math.random()-.5)*72-18;const c=starTints[Math.floor(Math.random()*starTints.length)];brightColors[i*3]=c.r;brightColors[i*3+1]=c.g;brightColors[i*3+2]=c.b;}
  const brightGeo=new THREE.BufferGeometry();brightGeo.setAttribute('position',new THREE.BufferAttribute(brightPositions,3));brightGeo.setAttribute('color',new THREE.BufferAttribute(brightColors,3));
  const brightStars=new THREE.Points(brightGeo,new THREE.PointsMaterial({size:.068,vertexColors:true,transparent:true,opacity:.78,sizeAttenuation:true,depthWrite:false}));scene.add(brightStars);

  const labelLayer=document.getElementById('galaxy-label-layer');const titleEl=document.getElementById('galaxy-node-title'),descEl=document.getElementById('galaxy-node-description'),catEl=document.getElementById('galaxy-category'),domainEl=document.getElementById('galaxy-domain'),connectionsEl=document.getElementById('galaxy-connections');
  let selected=null, selectedStation=null, userInteracting=false,interactionTimer=0,dragging=false,lastX=0,lastY=0,yaw=0,pitch=0,targetYaw=0,targetPitch=0,zoom=25,targetZoom=25;
  let pointerStartX=0,pointerStartY=0,pointerMoved=false,pinchDistance=0;
  const activePointers=new Map();
  let focusTarget=new THREE.Vector3(0,0,0),desiredFocus=focusTarget.clone();
  const stationLabelEls = stationHitTargets.map(item => {
    const el=document.createElement('span');
    el.className='galaxy-station-label';
    el.textContent=item.name;
    labelLayer.appendChild(el);
    return { ...item, label:el };
  });
  function connectedIds(id){return new Set(edges.filter(e=>e.includes(id)).flatMap(e=>e));}
  function selectNode(n){selected=n||null;selectedStation=null;setDroneTarget(n?{root:n.group,name:n.name,kind:'cube',label:n.label}:null);const related=n?connectedIds(n.id):null;
    stationLabelEls.forEach(item=>item.label.classList.remove('is-active'));
    for(const item of nodes){const active=!n||item.id===n.id||related.has(item.id);item.core.material.transparent=true;item.core.material.opacity=active?.99:.72;item.targetGlow=n&&item.id===n.id?1:0;item.label.classList.toggle('is-dim',!active);item.label.classList.toggle('is-active',!!n&&item.id===n.id);}
    lineMat.opacity=n?.68:.43;
    if(n){catEl.textContent=n.category;titleEl.textContent=n.name;descEl.textContent=n.desc;domainEl.textContent=n.domain;connectionsEl.textContent=String(edges.filter(e=>e.includes(n.id)).length)+' direct links';desiredFocus.copy(n.base);}
    else{catEl.textContent='CENTRAL IDENTITY';titleEl.textContent='INNOMINATE';descEl.textContent='Explore the connected map of my cybersecurity interests, tools, and learning journey. Select any glowing node or Space Station to inspect it.';domainEl.textContent='Cybersecurity';connectionsEl.textContent='7 primary branches';desiredFocus.set(0,0,0);}
  }
  function selectStation(item){
    selectNode(null);
    selectedStation=item;
    const originalStationLabel=stationLabelEls.find(labelItem=>labelItem.id===item.id)?.label||null;
    setDroneTarget({root:item.root,name:item.name,kind:'station',label:originalStationLabel});
    stationLabelEls.forEach(label=>label.label.classList.toggle('is-active',label.id===item.id));
    catEl.textContent='ORBITAL INFRASTRUCTURE';
    titleEl.textContent=item.name;
    descEl.textContent=item.id==='station-one'
      ? 'Explore this detailed orbital research station. Its habitation modules, rotating gravity rings, solar wings, illuminated windows and propulsion systems are modeled in 3D. Drag to orbit around it and use the wheel or pinch gesture to move closer or farther away.'
      : 'Explore this large orbital platform in 3D. Inspect its central structure, paired rotating rings, solar arrays, trusses, navigation lights and propulsion details. Drag to orbit around it and use the wheel or pinch gesture to move closer or farther away.';
    domainEl.textContent='Interactive 3D Space Station';
    connectionsEl.textContent='Drag to orbit · Zoom to inspect';
    desiredFocus.copy(item.root.position);
    targetYaw=item.id==='station-one'?.48:-.42;
    targetPitch=.24;
    targetZoom=item.id==='station-one'?8.7:8.2;
    setManual();
  }
  function setManual(){userInteracting=true;clearTimeout(interactionTimer);interactionTimer=setTimeout(()=>{userInteracting=false;},11000);}
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();
  const pointerDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  renderer.domElement.addEventListener('pointerdown',e=>{
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    renderer.domElement.setPointerCapture?.(e.pointerId);
    pointerStartX=e.clientX;pointerStartY=e.clientY;pointerMoved=false;
    if(activePointers.size===1){dragging=true;lastX=e.clientX;lastY=e.clientY;}
    else if(activePointers.size===2){dragging=false;const pts=[...activePointers.values()];pinchDistance=pointerDistance(pts[0],pts[1]);pointerMoved=true;}
    setManual();
  });
  renderer.domElement.addEventListener('pointermove',e=>{
    if(!activePointers.has(e.pointerId))return;
    const previous=activePointers.get(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(Math.hypot(e.clientX-pointerStartX,e.clientY-pointerStartY)>5)pointerMoved=true;
    if(activePointers.size>=2){const pts=[...activePointers.values()];const nextDistance=pointerDistance(pts[0],pts[1]);if(pinchDistance>0)targetZoom=Math.max(3.8,Math.min(48,targetZoom-(nextDistance-pinchDistance)*.035));pinchDistance=nextDistance;setManual();return;}
    if(!dragging)return;
    const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
    targetYaw-=dx*.004;targetPitch=Math.max(-.85,Math.min(.85,targetPitch+dy*.0035));setManual();
  });
  const stopDrag=e=>{activePointers.delete(e.pointerId);if(activePointers.size<2)pinchDistance=0;if(activePointers.size===1){const p=[...activePointers.values()][0];lastX=p.x;lastY=p.y;dragging=true;}else dragging=false;};
  renderer.domElement.addEventListener('pointerup',stopDrag);renderer.domElement.addEventListener('pointercancel',stopDrag);
  renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();targetZoom=Math.max(3.8,Math.min(48,targetZoom+e.deltaY*.018));setManual();},{passive:false});
  renderer.domElement.addEventListener('click',e=>{
    if(pointerMoved){pointerMoved=false;return;}
    const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);
    const stationHits=raycaster.intersectObjects(stationHitTargets.map(item=>item.hit),false);
    if(stationHits.length){const found=stationHitTargets.find(item=>item.hit===stationHits[0].object);if(found){selectStation(found);return;}}
    const hits=raycaster.intersectObjects(nodeObjects,false);if(hits.length){const obj=hits[0].object;const found=nodes.find(n=>n.core===obj);if(found){selectNode(selected?.id===found.id?null:found);setManual();return;}}
    // A tap/click on empty universe space clears the target and restores the
    // previous object's original label, returning the drone to idle hovering.
    selectNode(null);setManual();
  });
  let keyboardNodeIndex=0;
  renderer.domElement.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();keyboardNodeIndex=(keyboardNodeIndex+1)%nodes.length;selectNode(nodes[keyboardNodeIndex]);setManual();}
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();keyboardNodeIndex=(keyboardNodeIndex-1+nodes.length)%nodes.length;selectNode(nodes[keyboardNodeIndex]);setManual();}
    else if(e.key==='Enter'){e.preventDefault();selectNode(nodes[keyboardNodeIndex]);setManual();}
    else if(e.key==='Escape'){e.preventDefault();selectNode(null);setManual();}
  });
  document.getElementById('galaxy-reset').addEventListener('click',()=>{selectNode(null);targetYaw=0;targetPitch=0;targetZoom=25;setManual();});
  document.getElementById('galaxy-home').addEventListener('click',()=>{targetYaw=0;targetPitch=0;targetZoom=25;selectNode(null);setManual();});
  document.getElementById('galaxy-zoom-in').addEventListener('click',()=>{targetZoom=Math.max(3.8,targetZoom-3);setManual();});
  document.getElementById('galaxy-zoom-out').addEventListener('click',()=>{targetZoom=Math.min(48,targetZoom+3);setManual();});
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize();
  const clock=new THREE.Clock();let raf=0,elapsed=0,visible=true,docVisible=!document.hidden;
  const sectionObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&docVisible&&!raf)animate();},{threshold:.03});sectionObserver.observe(viewport);
  document.addEventListener('visibilitychange',()=>{docVisible=!document.hidden;if(!docVisible&&raf){cancelAnimationFrame(raf);raf=0;}else if(docVisible&&visible&&!raf)animate();});
  function animate(){if(!visible||!docVisible){raf=0;return;}raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;
    universeStationOne.update(elapsed,reduced);universeStationTwo.update(elapsed,reduced);
    if(!reduced&&!userInteracting&&!selected&&!selectedStation){targetYaw=.22*Math.sin(elapsed*.32);targetPitch=.19*Math.sin(elapsed*.24);targetZoom=25+2.2*Math.sin(elapsed*.42);const tour=[{t:0,id:'innominate'},{t:20,id:'osint'},{t:40,id:'pentest'},{t:60,id:'ai'},{t:80,id:'network'},{t:100,id:'network'}];const cycle=120,phase=elapsed%cycle;let current=tour[0],next=tour[1],span=next.t-current.t;for(let i=0;i<tour.length-1;i++)if(phase>=tour[i].t&&phase<tour[i+1].t){current=tour[i];next=tour[i+1];span=next.t-current.t;break;}if(phase>=tour[tour.length-1].t){current=tour[tour.length-1];next=tour[0];span=cycle-current.t;}const blend=Math.max(0,Math.min(1,(phase-current.t)/span));const eased=blend*blend*(3-2*blend);desiredFocus.copy(byId.get(current.id).base).lerp(byId.get(next.id).base,eased).multiplyScalar(.35);}
    // Frame-rate-independent exponential damping avoids the mechanical, stop-start camera feel.
    const cameraEase=1-Math.exp(-7.2*dt),zoomEase=1-Math.exp(-6.0*dt),focusEase=1-Math.exp(-5.8*dt);
    yaw+=(targetYaw-yaw)*cameraEase;pitch+=(targetPitch-pitch)*cameraEase;zoom+=(targetZoom-zoom)*zoomEase;focusTarget.lerp(desiredFocus,focusEase);
    for(const n of nodes){
      const amp=reduced?0:.085,slow=elapsed*.72+n.phase;
      n.group.position.set(n.base.x+Math.sin(slow)*amp+Math.sin(slow*.43)*amp*.35,n.base.y+Math.cos(slow*.83)*amp+Math.sin(slow*.37)*amp*.28,n.base.z+Math.sin(slow*.67)*amp*.55);
      if(!reduced){n.group.rotation.y=.19*Math.sin(elapsed*.58+n.phase);n.group.rotation.x=.13*Math.sin(elapsed*.47+n.phase*1.3);n.group.rotation.z=.065*Math.sin(elapsed*.40+n.phase*.7);}
      const pulse=1+(reduced?0:.022*Math.sin(elapsed*1.25+n.phase));n.core.scale.setScalar(n.size*cubeScale*pulse);n.edge.scale.setScalar(n.size*cubeScale*pulse);
      const glowEase=1-Math.exp(-9*dt);n.glowLevel+=(n.targetGlow-n.glowLevel)*glowEase;
      n.glow.material.opacity=.065+n.glowLevel*.58;n.glow.scale.setScalar(n.size*cubeScale*(3.8+n.glowLevel*1.05));
      n.core.material.forEach(material=>{material.emissiveIntensity=.17+n.glowLevel*.95;});n.edgeMaterial.opacity=.72+n.glowLevel*.26;
      n.edgeMaterial.color.setHex(n.targetGlow? (palette[n.type]||palette.secondary):(palette[n.type]||palette.secondary));
    }
    updateMK108Drone(dt,elapsed);
    const arr=lineGeo.attributes.position.array;edges.forEach((edge,i)=>{const a=byId.get(edge[0]).group.position,b=byId.get(edge[1]).group.position;arr[i*6]=a.x;arr[i*6+1]=a.y;arr[i*6+2]=a.z;arr[i*6+3]=b.x;arr[i*6+4]=b.y;arr[i*6+5]=b.z;});lineGeo.attributes.position.needsUpdate=true;
    for(let i=0;i<18;i++){const edge=edges[(i*2+(reduced?0:Math.floor(elapsed*1.25)))%edges.length],a=byId.get(edge[0]).group.position,b=byId.get(edge[1]).group.position;const t=reduced?i/18:(elapsed*.19+i/18)%1;packetPositions[i*3]=a.x+(b.x-a.x)*t;packetPositions[i*3+1]=a.y+(b.y-a.y)*t;packetPositions[i*3+2]=a.z+(b.z-a.z)*t;}packetGeo.attributes.position.needsUpdate=true;
    starMat.opacity=reduced?.78:.76+.08*Math.sin(elapsed*.58);
    if(!reduced){stars.rotation.y=elapsed*.00135;stars.rotation.x=Math.sin(elapsed*.09)*.006;farStars.rotation.y=-elapsed*.0005;brightStars.rotation.y=-elapsed*.00085;sunCore.rotation.y=elapsed*.048;sunCorona.rotation.z=elapsed*.066;sunCorona.scale.setScalar(1+.015*Math.sin(elapsed*1.5));outerCorona.rotation.z=-elapsed*.032;outerCorona.material.opacity=.07+.018*Math.sin(elapsed*.9);sunHalo.material.opacity=.96+.04*Math.sin(elapsed*1.1);}

    const distance=zoom;camera.position.set(focusTarget.x+Math.sin(yaw)*distance,focusTarget.y+Math.sin(pitch)*distance*.55+1.2,focusTarget.z+Math.cos(yaw)*distance);camera.lookAt(focusTarget);
    // Project labels into the overlay; hide labels behind the camera or outside the viewport.
    const w=host.clientWidth,h=host.clientHeight;for(const n of nodes){const v=n.group.position.clone();v.project(camera);const x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*h;const inView=v.z>-1&&v.z<1&&x>0&&x<w&&y>0&&y<h;n.label.style.display=inView?'block':'none';if(inView){n.label.style.transform=`translate(${x}px,${y-18}px) translate(-50%,-50%)`;n.label.style.opacity=n.label.classList.contains('is-dim')?'.16':String(Math.max(.22,Math.min(.95,1-(v.z+1)*.18)));}}
    for(const item of stationLabelEls){const v=item.root.position.clone();v.project(camera);const x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*h;const inView=v.z>-1&&v.z<1&&x>0&&x<w&&y>0&&y<h;item.label.style.display=inView?'block':'none';if(inView){item.label.style.transform=`translate(${x}px,${y-30}px) translate(-50%,-50%)`;item.label.style.opacity=selectedStation&&selectedStation.id===item.id?'1':'.88';}}
    renderer.render(scene,camera);
  }
  selectNode(null);animate();
  window.addEventListener('pagehide',()=>{
    if(raf)cancelAnimationFrame(raf);
    resizeObserver.disconnect();sectionObserver.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost',handleContextLost,false);
    renderer.domElement.removeEventListener('webglcontextrestored',handleContextRestored,false);
    const geometries=new Set(),materials=new Set(),textures=new Set();
    scene.traverse(obj=>{
      if(obj.geometry)geometries.add(obj.geometry);
      if(obj.material){
        (Array.isArray(obj.material)?obj.material:[obj.material]).forEach(material=>{
          materials.add(material);
          for(const value of Object.values(material))if(value&&value.isTexture)textures.add(value);
          if(material.uniforms)for(const uniform of Object.values(material.uniforms)){const value=uniform?.value;if(value?.isTexture)textures.add(value);}
        });
      }
    });
    geometries.forEach(geometry=>geometry.dispose());
    materials.forEach(material=>material.dispose());
    textures.forEach(texture=>texture.dispose());
    renderer.dispose();
  },{once:true});
})().catch(error=>{
  const fallback=document.getElementById('galaxy-fallback');
  if(fallback){fallback.hidden=false;fallback.textContent='The 3D visualization encountered an initialization error. Reload the page or use a browser with WebGL support.';}
  console.error('INNOMINATE Galaxy: initialization failed.',error);
});
