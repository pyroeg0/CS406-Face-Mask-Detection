"use strict";

// This report is a snapshot of LAB05, independent of the playground filters.
function plotExperiment(data, key) {
  const pr = key === "pr";
  const series = pr ? data.pr : data.losses[key];
  const n = data.losses.box[0].length;
  const cap = pr ? 1 : Math.ceil(Math.max(...series.flat()) * 2) / 2;
  const names = pr ? ["with_mask", "without_mask", "Average"] : ["Train", "Validation"];
  const palette = pr ? ["mint","rose","navy"] : ["navy","mint"];
  const points = pr ? series : series.map(values => values.map((v,i) =>
    (163+660*i/(n-1)) + "," + (786-660*v/cap)).join(" "));
  const ticks = [0,.25,.5,.75,1];
  const plot = $("#plot");
  // Reuse the plotting bounds of the original best_val/BoxPR_curve.svg.
  plot.innerHTML = `
    <div class="chart-axis">${pr ? "Validation precision" : "Loss"}</div>
    <div class="graph">
      ${ticks.map(t=>`<div class="rule" style="bottom:${100*t}%"><span>${(t*cap).toFixed(2)}</span></div>`).join("")}
      <svg viewBox="163 126 660 660" preserveAspectRatio="none" role="img" aria-label="${pr ? "Validation precision by recall" : key+" loss over "+n+" epochs"}">
        ${points.map((line,i)=>`<polyline class="${palette[i]}" vector-effect="non-scaling-stroke" points="${line}"/>`).join("")}
      </svg>
      <div class="tick-row">${ticks.map(t=>`<span>${pr ? t : Math.max(1,Math.round(n*t))}</span>`).join("")}</div>
    </div>
    <div class="chart-axis horizontal">${pr ? "Recall" : "Epoch"}</div>`;
  $("#legend").innerHTML = names.map((name,i)=>`<span class="${palette[i]}">${name}</span>`).join("");
}

function fillMatrix(matrix) {
  const names = ["with_mask","without_mask","background"];
  const rows = matrix.map((row,i) => {
    const cells = row.map((count,j) => {
      if (i === 2 && j === 2) return '<td aria-label="Not applicable">—</td>';
      const text = i === 2 ? count+" extra detections labeled "+names[j]+"." :
        j === 2 ? count+" missed faces labeled "+names[i]+"." :
        i === j ? count+" correctly detected "+names[i]+" faces." :
        count+" faces labeled "+names[i]+" predicted as "+names[j]+".";
      const state = i === j ? "hit" : count ? "miss" : "";
      return `<td><button class="${state}" aria-label="${text}" aria-pressed="false">${count}</button></td>`;
    }).join("");
    return `<tr><th scope="row">${names[i]}</th>${cells}</tr>`;
  });
  $("#matrix").innerHTML = `<thead><tr><th>Actual ↓<br>Predicted →</th>${names.map(name=>`<th scope="col">${name}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody>`;
  const cells = all("#matrix button");
  cells.forEach(button => {
    button.onclick = () => {
      cells.forEach(cell=>cell.ariaPressed=String(cell===button));
      $("#explain").textContent = button.ariaLabel;
    };
  });
  cells[0].click();
}

function showEvaluation(data) {
  const {test,validation,matrix:m,splits} = data;
  $(".split-summary").innerHTML = Object.entries(splits).map(([key,[images]]) =>
    `<span>${{train:"Train",val:"Validation",test:"Test"}[key]} <strong>${images}</strong></span>`
  ).join("") + `<span>${splits.test[1]} annotated test faces</span>`;
  const metrics = ["Precision","Recall","mAP@50","mAP@50–95"];
  $(".score-strip").innerHTML = [2,3,0,1].map(i=>`<div>
    <h3>${metrics[i]}</h3><strong>${test[0][i+1]}</strong> Test
    <small>Validation <span>${validation[i]}</span></small></div>`).join("");
  const buttons = all("[data-chart]");
  buttons.forEach(button => button.onclick = () => {
    buttons.forEach(item => item.ariaPressed = String(button === item));
    plotExperiment(data,button.dataset.chart);
  });
  buttons[0].click();
  fillMatrix(m);
  $("#per-class").innerHTML = `<thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>AP50</th><th>AP50–95</th></tr></thead>
    <tbody>${test.slice(1).map(([label,...values])=>`<tr><th scope="row"><b class="${label}"></b>${label}</th>
      ${values.map(value=>`<td>${value}</td>`).join("")}</tr>`).join("")}</tbody>`;
  const totals = [["Correct",m[0][0]+m[1][1]],["Missed",m[0][2]+m[1][2]],
    ["Extra",m[2][0]+m[2][1]],["Wrong class",m[0][1]+m[1][0]]];
  $(".errors").innerHTML = totals.map(([label,n])=>`<div><strong>${n}</strong>${label}</div>`).join("");
  $("#fixed").textContent = "Macro F1 "+data.macroF1+" at confidence 0.396 and IoU ≥ 0.50.";
  $("#evaluation-state").hidden = true;
  $("#report").hidden = false;
  updateNav();
}

fetch("/static/evaluation.json").then(response => {
  if (!response.ok) throw Error("No evaluation snapshot");
  return response.json();
}).then(showEvaluation).catch(() => {
  $("#evaluation-state").textContent = "Experiment results are unavailable.";
});
