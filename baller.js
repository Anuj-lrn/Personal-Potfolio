// =================== START: baller.js ===================

// ---------- DOM Elements ----------
const input = document.getElementById("commandInput");
const output = document.getElementById("output");

// ---------- Particle Background ----------
const canvas = document.createElement('canvas');
document.body.insertBefore(canvas, document.getElementById('baller-terminal'));
canvas.style.position = 'fixed';
canvas.style.top = 0;
canvas.style.left = 0;
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.zIndex = '-1';
const ctx = canvas.getContext('2d');
let W = window.innerWidth, H = window.innerHeight;
canvas.width = W; canvas.height = H;

let particles = [];
function spawnParticle() {
  return {
    x: Math.random()*W,
    y: Math.random()*H,
    vx: (Math.random()-0.5)*1.2,
    vy: (Math.random()-0.5)*1.2,
    r: 1 + Math.random()*2,
    life: 0.4 + Math.random()*0.6
  };
}
for(let i=0;i<150;i++) particles.push(spawnParticle());

window.addEventListener('resize', () => { W=canvas.width=window.innerWidth; H=canvas.height=window.innerHeight; });

// ---------- Draw Particles ----------
let time = 0;
function drawParticles() {
  ctx.clearRect(0,0,W,H);
  const cx = W/2 + Math.sin(time*0.0012)*W*0.1;
  const cy = H/2 + Math.cos(time*0.0011)*H*0.1;
  const g = ctx.createRadialGradient(cx, cy, 60, cx, cy, Math.max(W,H));
  g.addColorStop(0, `hsla(${(time*0.08)%360},100%,65%,0.6)`);
  g.addColorStop(1, `hsla(${((time*0.08)+140)%360},100%,18%,0.6)`);
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  for(let p of particles){
    p.x += p.vx; p.y += p.vy;
    if(p.x<0)p.x=W; if(p.x>W)p.x=0;
    if(p.y<0)p.y=H; if(p.y>H)p.y=0;
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = `hsla(${(time*0.12 + p.x*0.05 + p.y*0.05)%360},100%,70%,0.85)`;
    ctx.fill();
  }
  time += 1.6;
  requestAnimationFrame(drawParticles);
}
drawParticles();

// ---------- Print Output ----------
function printOutput(text){
  output.innerHTML += text + "\n";
  output.scrollTop = output.scrollHeight;
}

// ---------- Typewriter ----------
function typeWriter(element, text, speed = 50){
  return new Promise((resolve)=>{
    let i = 0;
    const cursor = document.createElement('span');
    cursor.textContent = '▊';
    cursor.classList.add('cursor');
    element.appendChild(cursor);

    function type(){
      if(i<text.length){
        cursor.insertAdjacentText('beforebegin', text[i]);
        i++;
        setTimeout(type,speed);
      } else {
        cursor.remove();
        resolve();
      }
    }
    type();
  });
}

// ---------- Shake/Glitch ----------
function triggerGlitch(){
  const terminal = document.getElementById('baller-terminal');
  terminal.classList.add('shake');
  setTimeout(()=>terminal.classList.remove('shake'),300);
  const colors = ["#ff00ff","#00ffff","#ff77ff"];
  const color = colors[Math.floor(Math.random()*colors.length)];
  output.style.color = color;
  setTimeout(()=>output.style.color="#ff77ff",300);
}

// ---------- Command Handling ----------
async function handleCommand(cmd){
  triggerGlitch();
  switch(cmd.toLowerCase()){
    case 'help':
      printOutput("🆘 Commands:\n- goals\n- current\n- social\n- fav player\n- chat\n- exit");
      break;
    case 'goals':
      printOutput("🎯 Goals:\n- Master DevSecOps\n- Build dope projects\n- Crack a baller job 🚀");
      break;
case 'current':
printOutput(`📍 Current Grind:
- MCA @ MET
- Learning Networking & Security
- Interactive portfolio,
I'm a (Your year) student in [your stream] with a strong interest in [domain]. While I don't have formal work experience yet, I've built my skills through projects/internships, and self-learning, which taught me adaptability and discipline.

I see myself as someone who learns fast, takes ownership, and doesn’t hesitate to step out of my comfort zone. I’m confident that with my fresh perspective and hunger to prove myself, I can deliver value from day one.`);
      break;
    case 'social':
      printOutput("🌐 GitHub: github.com/yourid\nLinkedIn: linkedin.com/in/yourid\nTwitter: twitter.com/yourid");
      break;
    case 'fav player':
      printOutput("⚽ CR7 🐐 - Work Hard, Dream Big, Stay Humble");
      break;
    case 'chat':
      printOutput("💬 Chat coming soon!");
      break;
    case 'exit':
      printOutput("👋 Back to normal terminal...");
      setTimeout(()=>window.location.href='index.html',1000);
      break;
    default:
      printOutput(`❌ Unknown command: ${cmd}`);
  }
}

// ---------- Input Event ----------
input.addEventListener('keypress', e=>{
  if(e.key==='Enter'){
    const cmd = input.value.trim();
    if(!cmd) return;
    printOutput("baller > " + cmd);
    handleCommand(cmd);
    input.value = '';
  }
});

// ---------- Initial Baller Effect ----------
(async ()=>{
  input.disabled = true;
  await typeWriter(output,"\nSwitching to BALLER MODE... 🔥\n",50);
  document.body.classList.add('theme-baller');
  input.disabled = false;
  input.focus();
  printOutput("🔥 BALLER Mode Activated! Type 'help' for commands.");
})();

// =================== END: baller.js ===================
