"""Rebuild the static evaluation snapshot from the saved LAB05 experiment."""
import csv
import json
import xml.etree.ElementTree as ET
from pathlib import Path

APP = Path(__file__).resolve().parent
RESULTS = APP.parent / "results"
METRICS = RESULTS / "metrics"
RUN = METRICS / "runs/main_yolo11n"


def table(name):
    html = (METRICS / "notebook" / name).read_text(encoding="utf-8")
    root = ET.fromstring(html[html.index("<table"):html.index("</table>")+8].replace("&nbsp;", " "))
    return [[cell.text.strip() for cell in row] for row in root.findall(".//tbody/tr")]


def export():
    scores = table("cell39_01.html")
    assert [row[0] for row in scores] == ["all", "with_mask", "without_mask"]
    matrix = [[int(x) for x in row[1:]] for row in table("cell40_00.html")]
    comparison = table("cell41_01.html")
    assert comparison[2][0] == "Macro F1 @ 0.396"
    summary = json.loads((RUN / "main_summary.json").read_text())
    validation = [f"{summary['metrics']['metrics/'+key+'(B)']:.2%}"
                  for key in ["precision", "recall", "mAP50", "mAP50-95"]]
    for i in range(2):
        assert comparison[i][1:3] == [validation[i+2], scores[0][i+3]]

    with (METRICS / "splits/split_summary.csv").open() as f:
        splits = {r["split"]: [int(r["num_images"]), int(r["total_boxes"])]
                  for r in csv.DictReader(f)}
    assert sum(sum(row) for row in matrix[:2]) == splits["test"][1]
    with (RUN / "results.csv").open() as f:
        log = list(csv.DictReader(f))
    assert [int(r["epoch"]) for r in log] == list(range(1, summary["epochs_completed"]+1))
    losses = {key: [[float(r[s+"/"+key+"_loss"]) for r in log] for s in ("train","val")]
              for key in ("box","cls","dfl")}

    # Preserve the three stored validation polylines in their original SVG coordinate system.
    plot = ET.parse(RESULTS / "plots/runs/main_yolo11n/best_val/BoxPR_curve.svg")
    lines = [line.get("points") for line in plot.findall(".//{*}polyline")
             if len(line.get("points").split()) > 2]
    assert len(lines) == 3 and all(points.startswith("163.00,126.00") for points in lines)
    snapshot = dict(test=scores, validation=validation, matrix=matrix,
                    macroF1=comparison[2][2], splits=splits, losses=losses, pr=lines)
    (APP / "static/evaluation.json").write_text(json.dumps(snapshot, indent=2)+"\n", encoding="utf-8")


if __name__ == "__main__":
    export()
