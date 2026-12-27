import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

 (() => {
  const username = "JohnBrits";
  const stage = document.getElementById("solar-stage");
  const panelTitle = document.getElementById("panel-title");
  const panelKicker = document.getElementById("panel-kicker");
  const panelDescription = document.getElementById("panel-description");
  const panelFacts = document.getElementById("panel-facts");
  const panelActions = document.getElementById("panel-actions");
  const panel = document.getElementById("planet-panel");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sections = {
    home: { kicker:"WELCOME TO MY UNIVERSE", title:"Hi, I'm John Britto.", description:"A Data Analytics graduate developing my skills in the MERN stack and turning data into clear, actionable insights.", facts:[["FOCUS","Data Analytics · Web Development"],["STATUS","Open to opportunities"]], actions:[["Explore projects ↗","#projects","primary-link"],["Email me","mailto:brittojohn289@gmail.com",""]] },
    about: { kicker:"PLANET 01 · ABOUT", title:"A little about me.", description:"I'm a data analytics graduate interested in practical software and the stories behind data. I bring together analytical thinking, dashboarding and web application development. I'm strengthening my MERN Stack skills through independent learning and hands-on projects.", facts:[["INTERESTS","Analytics · Software · Problem solving"],["MINDSET","Always learning"]], actions:[["GitHub profile ↗","https://github.com/JohnBrits","primary-link"]] },
    education: { kicker:"PLANET 02 · EDUCATION", title:"Learning is a journey.", description:"Data Analytics graduate with an ongoing interest in software engineering, data tools and building useful digital products.", facts:[["BACKGROUND","Data Analytics"],["CURRENT FOCUS","MERN Stack development"]], actions:[["Connect on LinkedIn ↗","https://www.linkedin.com/in/john-britto-52872832b","primary-link"]] },
    skills: { kicker:"PLANET 03 · TOOLKIT", title:"Tools in my orbit.", description:"A growing toolkit spanning web development, data analysis and application frameworks.", facts:[["DEVELOPMENT","JavaScript · React · MERN · HTML · CSS"],["DATA","Python · Jupyter · Power BI"],["FRAMEWORKS","Django · Flask · Databricks"]], actions:[["View GitHub ↗","https://github.com/JohnBrits","primary-link"]] },
    projects: { kicker:"PLANET 04 · PROJECTS", title:"Things I've built.", description:"Explore my public repositories, including projects in web development, data analytics and experimentation. The live project archive is available below.", facts:[["SOURCE","Public GitHub repositories"],["PROFILE","JohnBrits"]], actions:[["Open project archive ↓","#projects","primary-link"],["All repositories ↗","https://github.com/JohnBrits?tab=repositories",""]] },
    experience: { kicker:"PLANET 05 · EXPERIENCE", title:"Building through practice.", description:"I am growing my experience through hands-on projects, experimentation and continuous learning. I enjoy understanding real problems and creating practical solutions.", facts:[["APPROACH","Learn · Build · Improve"],["INTEREST","Real-world applications"]], actions:[["Connect on LinkedIn ↗","https://www.linkedin.com/in/john-britto-52872832b","primary-link"]] },
    github: { kicker:"PLANET 06 · GITHUB", title:"My code lives here.", description:"Browse my public repositories and follow along as I build, experiment and improve.", facts:[["USERNAME","JohnBrits"],["REPOSITORIES","Live GitHub integration below"]], actions:[["Visit GitHub ↗","https://github.com/JohnBrits","primary-link"]] },
    contact: { kicker:"PLANET 07 · CONTACT", title:"Let's make contact.", description:"I'm open to connecting with people, exploring opportunities and learning from interesting projects. Have something in mind? Let's talk.", facts:[["EMAIL","brittojohn289@gmail.com"],["LINKEDIN","john-britto-52872832b"]], actions:[["Send an email ↗","mailto:brittojohn289@gmail.com","primary-link"],["LinkedIn ↗","https://www.linkedin.com/in/john-britto-52872832b",""]] }
  };

  function showSection(key) {
    const item = sections[key] || sections.home;
    panelKicker.textContent = item.kicker;
    panelTitle.textContent = item.title;
    panelDescription.textContent = item.description;
    panelFacts.innerHTML = item.facts.map(([label,value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
    panelActions.innerHTML = item.actions.map(([label,url,klass]) => `<a class="panel-link ${klass}" href="${url}" ${url.startsWith("http") ? 'target="_blank" rel="noreferrer"' : ""}>${label}</a>`).join("");
    panel.classList.remove("panel-hidden");
    document.getElementById("planet-hint").textContent = key === "home" ? "SELECT A PLANET TO EXPLORE" : `${key.toUpperCase()} · SELECT ANOTHER PLANET`;
  }

  // Three.js scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02040a);
  const camera = new THREE.PerspectiveCamera(48, stage.clientWidth / stage.clientHeight, 0.1, 1200);
  camera.position.set(0, 85, 175);
  camera.lookAt(0, 0, 0); // Aim the initial camera at the solar system.
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  stage.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.045;
  controls.minDistance = 35;
  controls.maxDistance = 310;
  controls.maxPolarAngle = Math.PI * 0.86;
  controls.target.set(0,0,0);
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.22;

  scene.add(new THREE.AmbientLight(0x9aabc9, 0.8));
  const sunLight = new THREE.PointLight(0xffc66b, 2400, 500, 1.6);
  scene.add(sunLight);

  // Dense starfield
  const starCount = 7000;
  const starPositions = new Float32Array(starCount * 3);
  for (let i=0;i<starCount;i++) {
    const radius = 260 + Math.random()*650;
    const theta = Math.random()*Math.PI*2;
    const phi = Math.acos(2*Math.random()-1);
    starPositions[i*3] = radius*Math.sin(phi)*Math.cos(theta);
    starPositions[i*3+1] = radius*Math.cos(phi);
    starPositions[i*3+2] = radius*Math.sin(phi)*Math.sin(theta);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position",new THREE.BufferAttribute(starPositions,3));
  const stars = new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xdce8ff,size:0.85,sizeAttenuation:true,transparent:true,opacity:.9}));
  scene.add(stars);

  function makePlanetTexture(base, accent, bands=false) {
    const canvas = document.createElement("canvas"); canvas.width=512; canvas.height=256;
    const ctx=canvas.getContext("2d");
    const grad=ctx.createLinearGradient(0,0,512,256);grad.addColorStop(0,base);grad.addColorStop(.5,accent);grad.addColorStop(1,base);
    ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);
    for(let i=0;i<90;i++){
      const y=Math.random()*256, h=bands?2+Math.random()*13:1+Math.random()*5;
      ctx.fillStyle=`rgba(${Math.random()>0.5?"255,255,255":"0,0,0"},${.025+Math.random()*.11})`;ctx.fillRect(0,y,512,h);
    }
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }

  const sun = new THREE.Mesh(new THREE.SphereGeometry(7.2,48,48),new THREE.MeshBasicMaterial({color:0xffa32b}));
  scene.add(sun);
  const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(9,32,32),new THREE.MeshBasicMaterial({color:0xff8b26,transparent:true,opacity:.12,side:THREE.BackSide}));
  sun.add(sunGlow);
  const sunLabel = makeLabel("JOHN BRITTO",0xffd98a,1.15);sunLabel.position.set(0,10,0);scene.add(sunLabel);
  const planetSpecs = [
    {key:"about",name:"MERCURY",radius:1.35,distance:13,color:"#9a9b9d",accent:"#d8c6ad",speed:.85,size:1.35},
    {key:"education",name:"VENUS",radius:2.0,distance:19,color:"#c9874b",accent:"#f4d49a",speed:.62,size:1.7},
    {key:"skills",name:"EARTH",radius:2.35,distance:27,color:"#236fbd",accent:"#52c7a0",speed:.48,size:1.9},
    {key:"projects",name:"MARS",radius:1.8,distance:36,color:"#a9472e",accent:"#e18a55",speed:.36,size:1.6},
    {key:"experience",name:"JUPITER",radius:5.3,distance:51,color:"#b88761",accent:"#ead0a4",speed:.2,size:2.5,bands:true},
    {key:"github",name:"SATURN",radius:4.3,distance:69,color:"#bda77b",accent:"#e4d3a7",speed:.15,size:2.2,ring:true},
    {key:"contact",name:"NEPTUNE",radius:3.1,distance:87,color:"#2364c9",accent:"#64b9e8",speed:.11,size:1.9}
  ];
  const clickable=[];
  const orbitGroups=[];
  function makeLabel(text,color=0xffffff,scale=1) {
    const canvas=document.createElement("canvas");canvas.width=512;canvas.height=96;
    const ctx=canvas.getContext("2d");ctx.font="bold 38px Manrope, sans-serif";ctx.textAlign="center";ctx.fillStyle="#ffffff";ctx.shadowColor="#9edfff";ctx.shadowBlur=12;ctx.fillText(text,256,57);
    const tex=new THREE.CanvasTexture(canvas);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,color}));
    sprite.scale.set(13*scale,2.45*scale,1);return sprite;
  }
  function addOrbit(radius) {
    const curve=new THREE.EllipseCurve(0,0,radius,radius,0,Math.PI*2,false,0);
    const points=curve.getPoints(180).map(p=>new THREE.Vector3(p.x,0,p.y));
    const line=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x53627b,transparent:true,opacity:.37}));
    scene.add(line);
  }
  planetSpecs.forEach((spec,index)=>{
    addOrbit(spec.distance);
    const pivot=new THREE.Group();scene.add(pivot);orbitGroups.push({pivot,speed:spec.speed,index});
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(spec.radius,40,40),new THREE.MeshStandardMaterial({map:makePlanetTexture(spec.color,spec.accent,spec.bands),roughness:.88,metalness:.02}));
    mesh.position.set(spec.distance,0,0);mesh.userData={key:spec.key,name:spec.name};pivot.add(mesh);
    const label=makeLabel(spec.name,0xffffff,.72);label.position.set(spec.distance,spec.radius+2.5,0);pivot.add(label);
    if(spec.ring){
      const ring=new THREE.Mesh(new THREE.RingGeometry(spec.radius*1.35,spec.radius*2.05,96),new THREE.MeshStandardMaterial({color:0xc8b58c,side:THREE.DoubleSide,transparent:true,opacity:.7,roughness:1}));
      ring.rotation.x=Math.PI/2.35;mesh.add(ring);
    }
    clickable.push(mesh);
  });

  // A soft luminous solar corona
  const corona=new THREE.Mesh(new THREE.SphereGeometry(8.3,32,32),new THREE.MeshBasicMaterial({color:0xffa13c,transparent:true,opacity:.12,side:THREE.BackSide}));
  scene.add(corona);
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();
  renderer.domElement.addEventListener("pointerdown",()=>{controls.autoRotate=false;});
  renderer.domElement.addEventListener("click",(event)=>{
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
    pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObjects(clickable,false)[0];
    if(hit){showSection(hit.object.userData.key);controls.autoRotate=false;}
  });

  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
  }
  window.addEventListener("resize",resize);
  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    if(!reducedMotion){
      orbitGroups.forEach(({pivot,speed,index})=>{pivot.rotation.y=t*speed*.12;});
      sun.rotation.y=t*.08;corona.scale.setScalar(1+Math.sin(t*1.5)*.018);
      stars.rotation.y=t*.001;
    }
    controls.update();renderer.render(scene,camera);
  }
  animate();
  document.getElementById("loading").classList.add("hidden");
  showSection("home");

  // UI controls
  document.getElementById("panel-close").addEventListener("click",()=>panel.classList.add("panel-hidden"));
  document.getElementById("zoom-in").addEventListener("click",()=>{camera.position.multiplyScalar(.82);controls.update();});
  document.getElementById("zoom-out").addEventListener("click",()=>{camera.position.multiplyScalar(1.22);controls.update();});
  document.getElementById("reset-view").addEventListener("click",()=>{camera.position.set(0,85,175);controls.target.set(0,0,0);controls.autoRotate=!reducedMotion;controls.update();showSection("home");});
  document.getElementById("help-button").addEventListener("click",()=>document.getElementById("howto").classList.toggle("hidden"));
  document.getElementById("howto-close").addEventListener("click",()=>document.getElementById("howto").classList.add("hidden"));
  document.getElementById("more-button").addEventListener("click",()=>{
    const menu=document.getElementById("more-menu");const open=menu.classList.toggle("open");
    document.getElementById("more-button").setAttribute("aria-expanded",String(open));
  });
  document.querySelectorAll(".pill-action").forEach(button=>button.addEventListener("click",()=>showSection(button.dataset.planet)));
  document.getElementById("year").textContent=new Date().getFullYear();

  // GitHub repository cards: retained from the original portfolio.
  const grid=document.getElementById("project-grid"),count=document.getElementById("repo-count"),search=document.getElementById("project-search"),note=document.getElementById("github-note");
  let repositories=[];
  const escapeHTML=(value="")=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  function renderProjects(items){
    if(!items.length){grid.innerHTML='<div class="empty-state">No repositories match your search. Try another keyword.</div>';return;}
    grid.innerHTML=items.map(repo=>{
      const language=repo.language?`<span>${escapeHTML(repo.language)}</span>`:"";
      const topics=(repo.topics||[]).slice(0,2).map(topic=>`<span>${escapeHTML(topic)}</span>`).join("");
      const description=repo.description||"No description has been added to this repository yet.";
      const type=repo.fork?"FORKED REPOSITORY":(repo.language||"GITHUB PROJECT").toUpperCase();
      return `<article class="project-card"><div class="project-top"><span class="project-type">${escapeHTML(type)}</span><span class="project-number">★ ${Number(repo.stargazers_count)||0} stars</span></div><h3>${escapeHTML(repo.name)}</h3><p>${escapeHTML(description)}</p><div class="tags">${language}${topics}</div><a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer">View repository ↗</a></article>`;
    }).join("");
  }
  function filterProjects(){
    const term=search.value.trim().toLowerCase();
    const filtered=repositories.filter(repo=>[repo.name,repo.description,repo.language,...(repo.topics||[])].filter(Boolean).join(" ").toLowerCase().includes(term));
    count.textContent=`${filtered.length} of ${repositories.length} repositories`;renderProjects(filtered);
  }
  async function loadRepositories(){
    try{
      const response=await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated&type=owner`,{headers:{Accept:"application/vnd.github+json"}});
      if(!response.ok)throw new Error(`GitHub returned ${response.status}`);
      const data=await response.json();
      repositories=data.filter(repo=>!repo.archived).sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at));
      count.textContent=`${repositories.length} public repositories`;note.textContent="Projects update automatically from the public GitHub profile.";filterProjects();
    }catch(error){
      console.error("Could not load GitHub repositories:",error);count.textContent="Repositories unavailable";
      note.textContent="GitHub could not be reached right now. You can still browse all projects on GitHub.";
      grid.innerHTML=`<div class="empty-state">Couldn't load repositories just now. <a class="text-link" href="https://github.com/${username}?tab=repositories" target="_blank" rel="noopener noreferrer">Open GitHub instead ↗</a></div>`;
    }
  }
  search.addEventListener("input",filterProjects);loadRepositories();
})();'''
(out/"index.html").write_text(html, encoding="utf-8")
(out/"styles.css").write_text(css, encoding="utf-8")
(out/"script.js").write_text(js, encoding="utf-8")
print("Created:", *(str(p) for p in out.iterdir()), sep="\n")
