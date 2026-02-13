const video = document.getElementById("mainVideo");
const music = document.getElementById("bgMusic");
const tapLayer = document.getElementById("tapLayer");
const sections = document.querySelectorAll(".section");

let started=false;

/* TAP START */
tapLayer.addEventListener("pointerdown",async()=>{
  if(started) return;
  started=true;
  tapLayer.style.display="none";

  try{ video.currentTime=0; await video.play(); }catch{}
  try{ music.currentTime=0; await music.play(); }catch{}
});

/* GET ACTIVE SECTION (viewport center) */
function getActiveSection(){
  const center=window.innerHeight/2;
  for(const sec of sections){
    const r=sec.getBoundingClientRect();
    if(r.top<=center && r.bottom>=center){
      return sec;
    }
  }
  return null;
}

/* SCRATCH CANVAS */
const canvas=document.createElement("canvas");
canvas.className="scratch-canvas";
document.body.appendChild(canvas);
const ctx=canvas.getContext("2d");

function resizeCanvas(){
  const r=canvas.getBoundingClientRect();
  canvas.width=r.width;
  canvas.height=r.height;
}
window.addEventListener("resize",resizeCanvas);

function drawScratch(){
  resizeCanvas();
  const img=new Image();
  img.src="assets/scratch-texture.png";
  img.onload=()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);

    ctx.font="bold 26px serif";
    ctx.fillStyle="#5c3a00";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("Scratch to Reveal",canvas.width/2,canvas.height/2);
  };
}

/* SCROLL */
window.addEventListener("scroll",()=>{
  if(!started) return;

  const active=getActiveSection();
  if(!active) return;

  const t=parseFloat(active.dataset.time);
  if(Math.abs(video.currentTime-t)>0.4){
    video.currentTime=t;
  }

  if(active.classList.contains("scratch")){
    canvas.style.display="block";
    drawScratch();
  }else{
    canvas.style.display="none";
  }
});

/* SCRATCH INTERACTION */
let scratching=false;

canvas.addEventListener("pointerdown",()=>{
  scratching=true;
  document.body.style.overflow="hidden";
});

window.addEventListener("pointerup",()=>{
  scratching=false;
  document.body.style.overflow="";
});

canvas.addEventListener("pointermove",e=>{
  if(!scratching) return;

  const r=canvas.getBoundingClientRect();
  const x=e.clientX-r.left;
  const y=e.clientY-r.top;

  ctx.globalCompositeOperation="destination-out";
  ctx.beginPath();
  ctx.arc(x,y,40,0,Math.PI*2);
  ctx.fill();

  checkReveal();
});

function checkReveal(){
  const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let clear=0;
  for(let i=3;i<data.length;i+=4){
    if(data[i]===0) clear++;
  }
  const percent=clear/(data.length/4);
  if(percent>0.5){
    canvas.style.opacity=0;
    setTimeout(()=>{
      canvas.style.display="none";
      canvas.style.opacity=1;
    },400);
  }
}
