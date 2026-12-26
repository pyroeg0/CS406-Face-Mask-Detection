// A pleated mask drawn from a curved grid, scaled as a single vector illustration.
(() => {
  const svg = document.getElementById("mesh");
  const range = n => Array.from({length:n+1},(_,i)=>i/n);
  function point(u,v) {
    const arc = Math.sin(Math.PI*u);
    const fold = Math.sin(6*Math.PI*v)*Math.sin(Math.PI*v);
    const x = 117+228*u - 27*arc - 7*fold*arc + 7*v;
    const y = 46+19*u + 93*v + arc*(43*v-5) + 3*arc*fold;
    return x.toFixed(2)+","+y.toFixed(2);
  }
  const path = (points,attrs="") => '<path d="M'+points.join(" L")+'" '+attrs+'/>';
  const row = v => range(60).map(u=>point(u,v));
  const col = u => range(66).map(v=>point(u,v));
  const outline = [...row(0),...col(1),...row(1).reverse(),...col(0).reverse(),point(0,0)];
  svg.innerHTML = `
    <g stroke="currentColor" fill="none" stroke-width=".8">
      <path opacity=".4" stroke-dasharray="3 5" d="M0 32H460 M0 190H460 M107 0V210 M360 0V210"/>
      <path d="M102 32h10m-5 -5v10M355 32h10m-5 -5v10M102 190h10m-5 -5v10M355 190h10m-5 -5v10"/>
      <g transform="rotate(-9 230 110)">
        <g stroke-width="1.4">
          <path d="M119 51 C8 -32 23 133 124 135 M119 56 C15 -23 29 129 124 131"/>
          <path d="M346 70 C458 -8 460 139 351 154 M346 75 C452 1 454 135 351 150"/>
        </g>
        ${path(outline,'fill="var(--paper)" stroke-width="1.6"')}
        <g opacity=".65" stroke-width=".58">
          ${range(60).map(u=>path(col(u))).join("")}
          ${range(38).map(v=>path(row(v))).join("")}
        </g>
        ${[.21,.51,.81].map(v=>path([...row(v),...row(v+.07).reverse()],'fill="currentColor" fill-opacity=".22"')).join("")}
        ${[.03,.97].map(v=>path(row(v),'stroke-dasharray="3 2"')+path(col(v),'stroke-dasharray="3 2"')).join("")}
        ${[0,1].flatMap(u=>[0,1].map(v=>'<circle transform="translate('+point(u,v)+')" r="3" fill="currentColor"/>')).join("")}
      </g>
    </g>`;
})();
