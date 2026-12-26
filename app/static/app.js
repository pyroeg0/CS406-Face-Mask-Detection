"use strict";
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const stage = $("#stage"), preview = $("#preview"), dialog = $("dialog");
const slider = $("#threshold"), labels = all(".classrow input");
const colors = Object.fromEntries(labels.map(input => [
  input.value, getComputedStyle($("b." + input.value)).backgroundColor
]));
const theme = $("#theme");
function setDark(dark) {
  document.documentElement.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", dark);
  localStorage.setItem("dark", dark);
}
theme.onclick = () => setDark(theme.ariaPressed !== "true");
setDark(localStorage.getItem("dark") === "true");
function updateNav() {
  const links = all("nav a");
  const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = bottom ? links.at(-1) :
    links.findLast(link => $(link.hash).getBoundingClientRect().top <= 70) || links[0];
  for (const a of links) {
    a.classList.toggle("current", a === current);
    if (a === current) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  }
}
const mobile = matchMedia("(max-width:1023px)");
function alignNav() {
  $(mobile.matches ? ".facts" : "#system").append($(".tools"));
  updateNav();
}
mobile.addEventListener("change",alignNav);
addEventListener("scroll",updateNav,{passive:true});
addEventListener("resize",updateNav);
alignNav();

function modelStatus(state) {
  const badge = $(".status");
  if (badge.dataset.state === state) return;
  badge.dataset.state = state;
  badge.textContent = {loading:"Checking model",ready:"Model ready",error:"Model error",unknown:"Not checked"}[state];
}

// All model and annotation coordinates use fractions of the original image.
function draw(canvas, image, boxes) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = devicePixelRatio || 1;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  if (!image) return;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
  const scale = Math.min(w / iw, h / ih);
  const width = scale * iw, height = scale * ih;
  ctx.translate((w - width) / 2, (h - height) / 2);
  ctx.drawImage(image, 0, 0, width, height);
  const small = canvas.closest("#grid");
  const font = small ? 10 : w < 500 ? 10 : 12;
  const line = small ? 1.5 : 2.5;
  const pixels = boxes.map(box => box.xy.map((v,i) => v * (i % 2 ? height : width)));
  const occupied = [];
  for (const [index,{label, score}] of boxes.entries()) {
    const [x,y,r,b] = pixels[index];
    ctx.strokeStyle = "#0f172a80";
    ctx.lineWidth = line + 1;
    ctx.strokeRect(x,y,r-x,b-y);
    ctx.strokeStyle = colors[label];
    ctx.lineWidth = line;
    ctx.strokeRect(x,y,r-x,b-y);
    if (small) continue;
    const text = label + (score == null ? "" : " " + Math.round(score*100) + "%");
    ctx.font = "600 " + font + "px JetBrains, monospace";
    const tw = Math.min(width, Math.ceil(ctx.measureText(text).width) + 12);
    const th = Math.min(height, font + 10);
    // Pack labels in rows on either side of the box before covering another face.
    const center = (x+r)/2;
    let left = 0, top = 0, best = Infinity;
    for (let row = 0; row < 8 && best >= row * th; row++) {
      for (const vertical of [y-th-row*(th+3), b+row*(th+3)]) {
        for (const horizontal of [x-line/2,center-tw/2,r-tw,center-tw+5,center-5]) {
          const l = Math.max(0, Math.min(width-tw,horizontal));
          const t = Math.max(0, Math.min(height-th,vertical));
          const hits = ([x1,y1,x2,y2]) => l < x2 && l+tw > x1 && t < y2 && t+th > y1;
          const cost = row*(th+3) + (vertical >= b ? 7 : 0) + Math.abs(l-x)*.18
            + (occupied.some(hits) ? 10000 : 0) + (pixels.some(hits) ? 500 : 0);
          if (cost < best) {best=cost; left=l; top=t;}
        }
      }
    }
    if (top+th < y-1 || top > b+1) {
      ctx.beginPath();
      ctx.moveTo(center,top>b ? b : y);
      ctx.lineTo(Math.max(left,Math.min(left+tw,center)),top>b ? top : top+th);
      ctx.lineWidth=1.5;
      ctx.stroke();
    }
    occupied.push([left,top,left+tw,top+th]);
    ctx.fillStyle = colors[label];
    ctx.beginPath();
    ctx.roundRect(left,top,tw,th,3);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.textBaseline = "middle";
    if (tw > 12 && th >= font) ctx.fillText(text,left+6,top+th/2,tw-12);
  }
}

let frame, detections = [], visible = [], stream, controller, generation = 0;
let message = "", zoom, gallery = [], page = 0, filter = "All";
let mode = "prediction", reference = null, selected = null;
const modes = all("[data-view]");
function changeView(view) {
  selected = null;
  mode = view;
  render();
}
modes.forEach(btn => btn.onclick = () => changeView(btn.dataset.view));
$("#clear").onclick = () => changeView(mode);
function overlay() {
  if (mode === "original") return [];
  return selected ? [selected] : visible;
}
function paintView() {
  draw(preview,frame,overlay());
  if (dialog.open && zoom === "live") renderZoom();
}

// Crop directly from the displayed frame. Never upload a second time for inspection.
function inspectFaces() {
  const faces = $("#faces");
  const prompt = stream ? "Live preview" : message ? "Waiting for results" : "No visible faces";
  const rows = stream ? [] : visible;
  const thumbnails = [...faces.children];
  if (!rows.length) {
    if (faces.textContent !== prompt) faces.textContent = prompt;
    return;
  }
  if (thumbnails.length !== rows.length || thumbnails.some((el,i)=>el.box !== rows[i])) {
    faces.replaceChildren();
    const iw = frame.naturalWidth || frame.width, ih = frame.naturalHeight || frame.height;
    for (const box of rows) {
      const button = document.createElement("button");
      button.box = box;
      const crop = document.createElement("canvas");
      crop.width = crop.height = 144;
      const [x,y,r,b] = box.xy.map((v,i)=>v*(i%2 ? ih : iw));
      const side = Math.min(iw,ih,Math.max(r-x,b-y)*1.4);
      const left = Math.min(iw-side,Math.max(0,(x+r-side)/2));
      const top = Math.min(ih-side,Math.max(0,(y+b-side)/2));
      crop.getContext("2d").drawImage(frame,left,top,side,side,0,0,144,144);
      const tag = document.createElement("span");
      tag.textContent = box.score == null ? "GT" : Math.round(box.score*100)+"%";
      tag.className = box.label;
      button.title = "Isolate " + box.label + " " + tag.textContent;
      button.ariaLabel = button.title + ", face " + (faces.childElementCount+1);
      button.append(crop,tag);
      button.onclick = () => {
        if (mode === "original") mode = "prediction";
        selected = selected === box ? null : box;
        render();
        if (selected && stage.getBoundingClientRect().top < 0) {
          stage.scrollIntoView({block:"center"});
        }
      };
      faces.append(button);
    }
  }
  for (const el of faces.children) el.ariaPressed = String(el.box === selected);
}
$("#download").onclick = () => {
  if (!frame) return;
  const out = document.createElement("canvas");
  // Match the preview proportions while removing its letterbox margins.
  const iw = frame.naturalWidth || frame.width, ih = frame.naturalHeight || frame.height;
  const scale = Math.min(preview.width/iw,preview.height/ih);
  const w = Math.round(iw*scale), h = Math.round(ih*scale);
  out.width = w;
  out.height = h;
  out.getContext("2d").drawImage(preview,(preview.width-w)/2,(preview.height-h)/2,w,h,0,0,w,h);
  const a = document.createElement("a");
  a.download = "masklab-"+mode+".png";
  a.href = out.toDataURL();
  a.click();
};
function render() {
  const threshold = Number(slider.value);
  $("#value").value = threshold + "%";
  slider.style.setProperty("--pct", (threshold - 10) / 85 * 100 + "%");
  const enabled = labels.filter(i => i.checked).map(i => i.value);
  const truth = mode === "reference";
  slider.disabled = truth;
  if (truth) $("#value").value = "N/A";
  $('[data-view="reference"]').hidden = !reference || !frame;
  modes.forEach(btn => btn.ariaPressed = String(mode === btn.dataset.view));
  $("#countLabel").textContent = truth ? "Annotations" : "Detections";
  visible = truth ? reference.boxes.filter(b=>enabled.includes(b.label))
    : detections.filter(b => enabled.includes(b.label) && b.score >= threshold / 100);
  if (!visible.includes(selected)) selected = null;
  $("#clear").hidden = !selected;
  $("#exitFocus").hidden = !selected;
  $("#sourceName").hidden = Boolean(selected);
  const count = visible.length;
  let green = 0;
  for (const {value} of labels) {
    const n = visible.filter(box => box.label === value).length;
    $("#" + value).textContent = n;
    if (value === "with_mask") green = n;
  }
  $("#total").textContent = count;
  $(".bar").classList.toggle("empty", !count);
  $(".bar div").style.width = (count ? green / count * 100 : 0) + "%";
  const notice = $("#notice");
  notice.textContent = message || (!enabled.length ? "Turn on a class to see detections."
    : !count ? "No faces detected. Try a lower threshold or another image." : "");
  if (truth && enabled.length && !count && !message) notice.textContent = "No annotations for the selected classes.";
  notice.hidden = !notice.textContent || (!message && mode === "original");
  $("#download").disabled = $("#expand").disabled = !frame;
  inspectFaces();
  paintView();
}
slider.oninput = render;
labels.forEach(i => i.onchange = render);
function stop() {
  generation++;
  controller?.abort();
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  $("#camera span").textContent = "Webcam";
  $("#camera").ariaPressed = "false";
}
function reset(sample,entry = null) {
  stop();
  mode = "prediction";
  reference = entry;
  $("#sourceName").textContent = entry?.name || (sample != null ? "Sample image" : "Local image");
  controller = new AbortController();
  all(".samples button").forEach(b => b.ariaPressed = String(b.dataset.sample === sample));
  detections = [];
  frame = null;
  message = "Running detection…";
  $("#time").textContent = "— ms";
  $("#size").textContent = "Loading…";
  render();
  return generation;
}
function fail(id, error) {
  if (id !== generation) return;
  if ($(".status").dataset.state === "loading") modelStatus("unknown");
  stop();
  message = error.message || "Detection failed. Please try again.";
  if (!frame) $("#size").textContent = "No input";
  render();
}
async function predict(id, image, blob) {
  if (id !== generation) return;
  const form = new FormData();
  form.append("image",blob,"image");
  const wasReady = $(".status").dataset.state === "ready";
  if (!wasReady) modelStatus("loading");
  let result, res;
  try {
    res = await fetch("/api/predict",{method:"POST",body:form,signal:controller.signal});
    if (id !== generation) return;
    if (res.status >= 500) throw Error("Inference unavailable. Retry with a sample image.");
    result = await res.json();
    if (id !== generation) return;
    if (res.ok && !Array.isArray(result.boxes)) throw Error("Invalid detection response.");
    if (res.ok) modelStatus("ready");
  } catch (error) {
    if (id === generation) modelStatus("error");
    throw error;
  }
  if (!res.ok) throw Error(result.error || "Detection failed. Please try again.");
  if (id !== generation) return;
  detections = result.boxes;
  frame = image;
  message = "";
  $("#size").textContent = (image.naturalWidth || image.width) + " × " + (image.naturalHeight || image.height) + " px";
  $("#time").textContent = result.ms + " ms";
  render();
}
async function showPhoto(file, sample = null, entry = null) {
  const id = reset(sample,entry);
  let url;
  try {
    if (!file) file = await (await fetch(entry ? entry.img.src : "/samples/"+sample,{signal:controller.signal})).blob();
    if (file.size >= 12*1024*1024) throw Error("Choose a file smaller than 12 MB.");
    const img = new Image();
    img.src = url = URL.createObjectURL(file);
    await img.decode();
    if (id !== generation) return;
    frame = img;
    render();
    await predict(id,img,file);
  } catch (error) {
    fail(id,error.name === "EncodingError" ? Error("Use a valid JPG, PNG or WebP image.") : error);
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}
all(".samples button").forEach(b => b.onclick = () => showPhoto(null,b.dataset.sample));
$("#upload").onclick = stage.onclick = () => $("#file").click();
$("#exitFocus").onclick = () => changeView(mode);
stage.onkeydown = e => {
  if (["Enter"," "].includes(e.key)) {e.preventDefault(); stage.click();}
};
$("#file").onchange = e => {
  if (e.target.files.length) showPhoto(e.target.files[0]);
  e.target.value = "";
};
stage.ondragover = e => {e.preventDefault(); stage.classList.add("drag");};
stage.ondragleave = () => stage.classList.remove("drag");
stage.ondrop = e => {
  e.preventDefault();
  stage.classList.remove("drag");
  if (e.dataTransfer.files.length) showPhoto(e.dataTransfer.files[0]);
};

$("#camera").onclick = async () => {
  if ($("#camera").ariaPressed === "true") {showPhoto(null,"1");return;}
  const id = reset(null);
  $("#sourceName").textContent = "Live camera";
  $("#camera span").textContent = "Stop";
  $("#camera").ariaPressed = "true";
  message = "Waiting for camera permission…";
  render();
  try {
    const camera = await navigator.mediaDevices.getUserMedia({video:{width: {ideal:960}},audio:false});
    if (id !== generation) {camera.getTracks().forEach(t => t.stop());return;}
    stream = camera;
    const video = document.createElement("video");
    video.muted = video.playsInline = true;
    video.srcObject = stream;
    stream.getVideoTracks()[0].onended = () => fail(id, Error("Camera stopped. Retry Webcam or choose an image."));
    await video.play();
    // One request in flight. Draw the exact frame sent to the model, including mirroring.
    while (id === generation) {
      const snap = document.createElement("canvas");
      snap.width = video.videoWidth;
      snap.height = video.videoHeight;
      const ctx = snap.getContext("2d");
      ctx.translate(snap.width,0);
      ctx.scale(-1,1);
      ctx.drawImage(video,0,0);
      const jpeg = await new Promise(done => snap.toBlob(done,"image/jpeg",.86));
      await predict(id,snap,jpeg);
      await new Promise(requestAnimationFrame);
    }
  } catch (e) {
    fail(id,Error(e.name === "NotAllowedError"
      ? "Camera permission denied. Allow camera access and retry, or choose an image."
      : "Webcam unavailable. Check the camera or choose an image."));
  }
};
addEventListener("pagehide",stop);

function enlarge(entry) {
  zoom = entry;
  $("#compare").hidden = entry === "live";
  dialog.showModal();
  renderZoom();
}
function renderZoom() {
  if (!dialog.open) return;
  if (zoom === "live") draw($("#large"),frame,overlay());
  else draw($("#large"),zoom.img,$("#annotations").checked ? zoom.boxes : []);
}
$("#expand").onclick = () => enlarge("live");
$("#compare").onclick = () => {
  dialog.close();
  labels.forEach(input=>input.checked=true);
  showPhoto(null,null,zoom);
  $("#demo").scrollIntoView();
  $('[data-view="prediction"]').focus({preventScroll:true});
};
dialog.onclick = e => {if (e.target === dialog) dialog.close();};
new ResizeObserver(renderZoom).observe($("#large"));
new ResizeObserver(render).observe(stage);

const grid = $("#grid");
const gridSize = () => Number(getComputedStyle(grid).getPropertyValue("--columns")) * 2;
let pageSize = gridSize();
new ResizeObserver(() => {
  const size = gridSize();
  if (size === pageSize) return;
  page = Math.floor(page*pageSize/size);
  pageSize = size;
  if (gallery.length) showGrid();
}).observe(grid);
const thumbObserver = new ResizeObserver(entries => entries.forEach(({target}) => target.redraw()));
function showGrid() {
  thumbObserver.disconnect();
  grid.replaceChildren();
  const rows = gallery.filter(item => filter === "All" || item.boxes.some(b => b.label === filter));
  const start = page * pageSize;
  for (const item of rows.slice(start,start+pageSize)) {
    const button = document.createElement("button"), canvas = document.createElement("canvas");
    button.ariaLabel = "View " + item.name;
    button.disabled = true;
    button.append(canvas);
    grid.append(button);
    const img = new Image();
    canvas.redraw = () => {if (img.naturalWidth) draw(canvas,img,$("#annotations").checked ? item.boxes : []);};
    img.onload = () => {button.disabled = false; canvas.redraw();};
    img.onerror = () => button.textContent = "Image unavailable";
    img.src = "/dataset/" + item.name;
    button.onclick = () => enlarge({...item,img});
    thumbObserver.observe(canvas);
  }
  $("#pageInfo").textContent = (start+1)+"–"+Math.min(start+pageSize,rows.length)+" of "+rows.length+" images";
  $("#prev").disabled = page === 0;
  $("#next").disabled = start+pageSize >= rows.length;
}
$("#prev").onclick = () => {page--; showGrid();};
$("#next").onclick = () => {page++; showGrid();};
$("#annotations").onchange = () => all("#grid canvas").forEach(c => c.redraw());
all("#filters button").forEach(b => b.onclick = () => {
  filter = b.textContent;
  all("#filters button").forEach(el => el.ariaPressed = String(el === b));
  page = 0;
  showGrid();
});
fetch("/api/gallery").then(res => res.json()).then(items => {gallery = items;showGrid();})
  .catch(() => $("#pageInfo").textContent = "Unable to load dataset.");

document.fonts.load("600 12px JetBrains").then(render);
showPhoto(null,"1");
