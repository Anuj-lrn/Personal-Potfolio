// =================== START: script.js ===================

/* ================= Background: Trippy gradient + interactive particles ================= */
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d', { alpha: true });
let W, H, time = 0;
let mouse = { x: 0, y: 0 };
let particles = [];

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  const target = Math.min(120, Math.floor((W * H) / 18000));
  particles = Array.from({ length: target }, () => spawnParticle());
}
window.addEventListener('resize', resize);

function spawnParticle() {
  return {
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    r: 1 + Math.random() * 2,
    life: 0.4 + Math.random() * 0.6
  };
}

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
});

function drawBackground() {
  const cx = W/2 + Math.sin(time*0.0012)*W*0.1;
  const cy = H/2 + Math.cos(time*0.0011)*H*0.1;
  const g = ctx.createRadialGradient(cx, cy, 60, cx, cy, Math.max(W,H));
  g.addColorStop(0, `hsla(${(time*0.08)%360},100%,65%,0.7)`);
  g.addColorStop(1, `hsla(${((time*0.08)+140)%360},100%,18%,0.7)`);
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for(let y=0; y<H; y+=3){ ctx.fillRect(0,y,W,1); }

  for (let p of particles) {
    const dx = mouse.x - p.x;
    const dy = mouse.y - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const force = Math.min(1.5 / dist, 0.03);

    p.vx += (dx * force + Math.sin(time*0.003 + p.y*0.01)*0.02) * 0.02;
    p.vy += (dy * force + Math.cos(time*0.003 + p.x*0.01)*0.02) * 0.02;

    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.985; p.vy *= 0.985;

    if (p.x < -10) p.x = W+10; if (p.x > W+10) p.x = -10;
    if (p.y < -10) p.y = H+10; if (p.y > H+10) p.y = -10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fillStyle = `hsla(${(time*0.12 + p.x*0.05 + p.y*0.05)%360},100%,65%,0.85)`;
    ctx.fill();
  }

  time += 1.6;
  requestAnimationFrame(drawBackground);
}
resize();
drawBackground();

/* ================= App State / Elements ================= */
const nameScreen = document.getElementById('nameScreen');
const usernameInput = document.getElementById('usernameInput');
const startBtn = document.getElementById('startBtn');

const bootScreen = document.getElementById('bootScreen');
const bootText = document.getElementById('bootText');

const terminalScreen = document.getElementById('terminalScreen');
const output = document.getElementById('output');
const commandInput = document.getElementById('commandInput');
const promptSpan = document.getElementById('prompt');
const modeIndicator = document.getElementById('modeIndicator');
const termTitle = document.getElementById('termTitle');

let userName = '';
let role = 'visitor'; // visitor | friend | owner

const FRIENDS = {
  'raj':   { greet: "Raj! Your DevOps playlist is ready 🎧", cmd: "raj"   },
  'akash':   { greet: "Akash! Welcome back, champ ⚡", cmd: "akash"              }
};

/* ================= Step 1: Name prompt → Step 2: Boot ================= */
function beginFlow() {
  const raw = usernameInput.value.trim();
  userName = raw || 'visitor';

  const lower = userName.toLowerCase();
  if (lower === 'anuj') role = 'owner';
  else if (FRIENDS[lower]) role = 'friend';
  else role = 'visitor';

  nameScreen.classList.add('hidden');
  bootScreen.classList.remove('hidden');
  runBootSequence();
}

startBtn.addEventListener('click', beginFlow);
usernameInput.addEventListener('keydown', (e)=>{
  if (e.key === 'Enter') beginFlow();
});

/* ================= Boot sequence typewriter ================= */
function typeLines(lines, delay=700, done){
  let i = 0;
  bootText.textContent = '';
  const tick = () => {
    if (i < lines.length){
      bootText.textContent += lines[i] + '\n';
      i++;
      setTimeout(tick, delay);
    } else {
      done && done();
    }
  };
  tick();
}

function runBootSequence(){
  const hello =
    role === 'friend' ? `Authenticating friend (${userName})... OK`
  : role === 'owner'  ? `Authenticating owner (Anuj)... OK`
  : `Authenticating user (${userName})... OK`;

  const lines = [
    "Initializing Psychedelic Terminal...",
    "Loading modules...",
    hello,
    "Preparing UI...",
    "Ready."
  ];
  typeLines(lines, 650, () => {
    bootScreen.classList.add('hidden');
    showTerminal();
  });
}

/* ================= Step 3: Show terminal ================= */
function computePrompt(){
  if (role === 'friend') return `(friend@${userName}:~$)`;
  if (role === 'owner')  return `(anuj@Darklord:~$)`;
  return `(visitor@:~$)`;
}

function showTerminal(){
  promptSpan.textContent = computePrompt();
  termTitle.textContent = (role === 'owner')
    ? 'anuj@portfolio — ~'
    : `${role}@portfolio — ~`;

  terminalScreen.classList.remove('hidden');
  output.textContent = '';
  greet();
  commandInput.focus();
}

function greet(){
  const welcome = {
    owner:  "Welcome back, Anuj. System at your command.",
    friend: FRIENDS[userName.toLowerCase()].greet,
    visitor:"Hi there! I’m Anuj — DevSecOps aspirant. Type 'help' to explore fast."
  };
  println(welcome[role]);
}

/* ================= Terminal helpers ================= */
function println(text=''){ output.textContent += text + '\n'; scrollToBottom(); }
function scrollToBottom(){ output.scrollTop = output.scrollHeight; }
function echoCmd(cmd){ println(`${computePrompt()} ${cmd}`); }

/* ================= Command handling ================= */
commandInput.addEventListener('keydown', (e)=>{
  if (e.key === 'Enter'){
    const cmd = commandInput.value.trim();
    if (!cmd) return;
    echoCmd(cmd);
    handleCommand(cmd.toLowerCase());
    commandInput.value = '';
  }
});

function handleCommand(cmd){
  const lowerName = userName.toLowerCase();
  if (role === 'friend' && FRIENDS[lowerName] && cmd === FRIENDS[lowerName].cmd){
    println(`Private note for ${userName}:`);
    println(`• Favorite track queued. • DM open. • Coffee owed ☕`);
    return;
  }

  switch(cmd){
    case 'help':
      println(
`Available commands:
  help        → show this help
  about       → who is Anuj
  skills      → core tools & tech
  contact     → how to reach me
  clear       → clear the terminal
  exit        → end session (restart)
  baller      → switch to baller mode
${role==='friend' ? `  ${FRIENDS[lowerName].cmd}  → your special drop` : ''}`
      );
      break;

    case 'about':
      println("I’m Anuj Singh currently pursuing MCA @ MET Mumbai • Aspiring to be a DevSecOps & Cloud security guy.");
      resumeLink("https://anuj-portfolio.com/resume.pdf");
      linkVideo("https://www.youtube.com/watch?v=example");
      println("I love automating pipelines, securing infra, and shipping fast but safe.");
      break;

    case 'skills':
      println(`Skills:
  • Linux • Git • Docker • Kubernetes
  • AWS • Terraform • Jenkins (CI/CD)
  • Security testing • Monitoring`);
      break;

    case 'contact':
      println(`Contact:
  • Email: anuj@example.com
  • GitHub: github.com/anuj
  • LinkedIn: linkedin.com/in/anuj`);
      break;

    case 'clear':
      output.textContent = '';
      break;

    case 'exit':
      resetSession();
      break;

    case 'baller':
      println("Redirecting to BALLER MODE...");
      setTimeout(() => {
        window.location.href = "baller.html"; // load baller mode page
      }, 800);
      break;

    default:
      println(`Command not found: ${cmd}. Try 'help'.`);
  }
}

/* ================= Reset session to Step 1 ================= */
function resetSession(){
  output.textContent = '';
  commandInput.value = '';
  terminalScreen.classList.add('hidden');
  bootScreen.classList.add('hidden');
  nameScreen.classList.remove('hidden');

  role = 'visitor';
  userName = '';
  usernameInput.value = '';
  promptSpan.textContent = '(visitor@anuj:~$)';
  modeIndicator.textContent = 'Mode: Professional';
  termTitle.textContent = 'anuj@portfolio — ~';

  setTimeout(()=>usernameInput.focus(), 50);
}

// Autofocus at start
window.addEventListener('load', () => {
  usernameInput.focus();
});

document.getElementById("darkModeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});

// =================== END: script.js ===================
