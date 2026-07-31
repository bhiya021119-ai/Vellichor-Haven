const $ = (s) => document.querySelector(s);
const body = document.body;
const themes = { lonely: "narnia", healing: "camp", softlove: "gryffindor", nostalgic: "academia" };
const lettersKey = "vellichor-letters";
const bouquetKey = "vellichor-bouquet";
const starterLetters = [
  "You made it through every difficult day before this one. I think that means something.",
  "Maybe healing is simply learning to meet yourself with gentler hands.",
  "I hope a small, unexpected joy finds you before the day is over.",
  "You do not have to be extraordinary to deserve a soft place to land.",
  "Somewhere, someone is grateful you stayed. I am, too."
];
const spotifyKey = "vellichor-spotify";
const spotifyForm = $("#spotify-form");
const spotifyUrl = $("#spotify-url");
const spotifyPlayer = $("#spotify-player");
const spotifyStatus = $("#spotify-status");
function spotifyEmbed(url) {
  try {
    const parsed = new URL(url.trim());
    if (!/(^|\.)spotify\.com$/.test(parsed.hostname)) return null;
    const match = parsed.pathname.match(/^\/(playlist|album|track|episode|show)\/([A-Za-z0-9]+)/);
    return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator` : null;
  } catch { return null; }
}
function loadSpotify(url) {
  const embed = spotifyEmbed(url);
  if (!embed) { spotifyStatus.textContent = "Please paste a valid Spotify playlist, album, track, show, or episode link."; return false; }
  spotifyPlayer.innerHTML = `<iframe src="${embed}" title="Your saved Spotify music" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
  spotifyUrl.value = url;
  spotifyStatus.textContent = "Saved in this haven. Press play when you are ready.";
  return true;
}
const savedSpotify = localStorage.getItem(spotifyKey); if (savedSpotify) loadSpotify(savedSpotify);
spotifyForm.addEventListener("submit", event => { event.preventDefault(); if (loadSpotify(spotifyUrl.value)) localStorage.setItem(spotifyKey, spotifyUrl.value.trim()); });
$("#clear-spotify").addEventListener("click", () => { localStorage.removeItem(spotifyKey); spotifyUrl.value = ""; spotifyPlayer.innerHTML = "<p>♬<br><span>Your favorite songs have a seat by the fire.</span></p>"; spotifyStatus.textContent = "Your saved playlist has been removed."; });
function chooseTheme(theme) {
  body.dataset.theme = theme;
  document.querySelectorAll(".world-card").forEach(card => card.classList.toggle("active", card.dataset.theme === theme));
  localStorage.setItem("vellichor-theme", theme);
}
chooseTheme(localStorage.getItem("vellichor-theme") || "gryffindor");
document.querySelectorAll(".world-card").forEach(card => card.addEventListener("click", () => chooseTheme(card.dataset.theme)));
document.querySelectorAll("[data-mood]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-mood]").forEach(b => b.classList.remove("active")); button.classList.add("active"); chooseTheme(themes[button.dataset.mood]);
  document.querySelector("#read").scrollIntoView({ behavior: "smooth", block: "start" });
}));

// Gentle browser-made ambience: no account, cookies, or streaming media needed.
let audioContext, ambience, ambienceMaster, soundOn = false;
function toggleSound() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (soundOn) { ambience.forEach(node => node.stop()); ambience = null; soundOn = false; }
  else {
    ambienceMaster = audioContext.createGain(); ambienceMaster.gain.value = $("#volume").value / 1000; ambienceMaster.connect(audioContext.destination);
    const noise = audioContext.createBufferSource(); const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate); const data = buffer.getChannelData(0); for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1; noise.buffer=buffer; noise.loop=true;
    const filter = audioContext.createBiquadFilter(); filter.type="lowpass"; const preset=$("#ambience").value; filter.frequency.value=preset === "fire" ? 420 : preset === "rain" ? 1550 : preset === "snow" ? 900 : 670; noise.connect(filter).connect(ambienceMaster); noise.start();
    const tone = audioContext.createOscillator(); const toneGain = audioContext.createGain(); tone.type="sine"; tone.frequency.value=preset === "forest" ? 196 : preset === "snow" ? 220 : preset === "rain" ? 98 : 130.8; toneGain.gain.value=.04; tone.connect(toneGain).connect(ambienceMaster); tone.start(); ambience=[noise,tone]; soundOn=true;
  }
  $(".sound-toggle span").textContent = soundOn ? "Sound on" : "Sound off";
}
$(".sound-toggle").addEventListener("click",toggleSound);
$("#volume").addEventListener("input",e=>{if(ambienceMaster) ambienceMaster.gain.value=e.target.value/1000;});
$("#ambience").addEventListener("change",()=>{if(soundOn){toggleSound();toggleSound();}});

const textarea = $("#letter");
textarea.addEventListener("input", () => $("#letter-count").textContent = `${textarea.value.length} / 800`);
function storedLetters(){try{return JSON.parse(localStorage.getItem(lettersKey)) || []}catch{return []}}
function showRandomLetter(){const all=[...starterLetters,...storedLetters()]; $("#random-letter").textContent=`“${all[Math.floor(Math.random()*all.length)]}”`;}
$("#random-letter-button").addEventListener("click",showRandomLetter);
$("#letter-form").addEventListener("submit",e=>{e.preventDefault(); const list=storedLetters(); list.push(textarea.value.trim()); localStorage.setItem(lettersKey,JSON.stringify(list)); textarea.value=""; $("#letter-count").textContent="0 / 800"; $("#random-letter").textContent="“Your letter has been folded into the quiet. Thank you for leaving it here.”";});

const stems=$(".stems"), vase=$("#vase");
function addFlower(flower){const item=document.createElement("span"); item.className="placed-flower"; item.textContent=flower; stems.append(item);}
document.querySelectorAll(".flower-tray button").forEach(button=>{button.addEventListener("click",()=>addFlower(button.dataset.flower));button.addEventListener("dragstart",e=>e.dataTransfer.setData("flower",button.dataset.flower));});
vase.addEventListener("dragover",e=>e.preventDefault()); vase.addEventListener("drop",e=>{e.preventDefault();addFlower(e.dataTransfer.getData("flower"));});
$("#reset-bouquet").addEventListener("click",()=>{stems.innerHTML="";$("#bouquet-message").textContent="A fresh vase waits for you.";});
$("#save-bouquet").addEventListener("click",()=>{localStorage.setItem(bouquetKey,stems.innerHTML);$("#bouquet-message").textContent="Kept safely — a little garden for later.";});
stems.innerHTML=localStorage.getItem(bouquetKey)||"";
$("#bookmark-button").addEventListener("click",()=>{const now=new Date().toLocaleDateString(undefined,{month:"long",day:"numeric"});localStorage.setItem("vellichor-bookmark",now);$("#bookmark-text").textContent=`A quiet moment, saved on ${now}.`;});
const savedBookmark=localStorage.getItem("vellichor-bookmark"); if(savedBookmark) $("#bookmark-text").textContent=`A quiet moment, saved on ${savedBookmark}.`;
$(".menu-button").addEventListener("click",e=>{const nav=$("nav");nav.classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",nav.classList.contains("open"));});
