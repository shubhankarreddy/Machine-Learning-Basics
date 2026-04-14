function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createSVG(width, height) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "svg-frame");
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

function addSVGElement(svg, tag, attrs) {
  const svgNS = "http://www.w3.org/2000/svg";
  const element = document.createElementNS(svgNS, tag);
  Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
  svg.appendChild(element);
  return element;
}

function initConfidenceDemo() {
  const root = document.querySelector("[data-demo='confidence']");
  if (!root) return;

  const slider = root.querySelector("input[type='range']");
  const stage = root.querySelector(".demo-stage");
  const sampleOut = root.querySelector("[data-sample-size]");
  const intervalOut = root.querySelector("[data-interval-width]");

  const draw = () => {
    const sampleSize = Number(slider.value);
    const width = clamp((36 / Math.sqrt(sampleSize)) * 10, 18, 110);
    sampleOut.textContent = sampleSize.toString();
    intervalOut.textContent = `${width.toFixed(1)} pts`;

    stage.innerHTML = "";
    const svg = createSVG(620, 320);
    addSVGElement(svg, "rect", { x: 60, y: 22, width: 500, height: 260, rx: 18, fill: "rgba(255,255,255,0.65)" });
    addSVGElement(svg, "line", { x1: 310, y1: 40, x2: 310, y2: 272, stroke: "#e79c26", "stroke-width": 3, "stroke-dasharray": "8 8" });
    addSVGElement(svg, "text", { x: 324, y: 58, fill: "#5f6779", "font-size": 14, "font-family": "IBM Plex Sans" }).textContent = "true average";

    for (let i = 0; i < 15; i += 1) {
      const meanShift = (Math.sin((sampleSize + i) * 1.9) + Math.cos((sampleSize + i) * 0.9)) * 18;
      const center = 310 + meanShift;
      const y = 72 + i * 13;
      const left = center - width;
      const right = center + width;
      const hitsTruth = left <= 310 && right >= 310;
      addSVGElement(svg, "line", {
        x1: left,
        y1: y,
        x2: right,
        y2: y,
        stroke: hitsTruth ? "#1f9d63" : "#dd4c3c",
        "stroke-width": 7,
        "stroke-linecap": "round"
      });
      addSVGElement(svg, "circle", { cx: center, cy: y, r: 5.5, fill: "#172033" });
    }

    stage.appendChild(svg);
  };

  slider.addEventListener("input", draw);
  draw();
}

function initBestFitDemo() {
  const root = document.querySelector("[data-demo='best-fit']");
  if (!root) return;

  const slope = root.querySelector("[data-slope]");
  const intercept = root.querySelector("[data-intercept]");
  const slopeOut = root.querySelector("[data-slope-value]");
  const interceptOut = root.querySelector("[data-intercept-value]");
  const mseOut = root.querySelector("[data-mse]");
  const stage = root.querySelector(".demo-stage");

  const points = [
    [1.2, 2.4], [1.8, 3.1], [2.1, 3.9], [2.8, 4.3],
    [3.1, 4.8], [3.8, 5.9], [4.4, 6.2], [5.1, 7.1]
  ];

  const draw = () => {
    const m = Number(slope.value);
    const b = Number(intercept.value);
    slopeOut.textContent = m.toFixed(1);
    interceptOut.textContent = b.toFixed(1);

    let totalError = 0;
    stage.innerHTML = "";
    const svg = createSVG(620, 340);
    addSVGElement(svg, "rect", { x: 54, y: 24, width: 520, height: 270, rx: 18, fill: "rgba(255,255,255,0.65)" });
    addSVGElement(svg, "line", { x1: 80, y1: 280, x2: 560, y2: 280, stroke: "#8b93a7", "stroke-width": 2 });
    addSVGElement(svg, "line", { x1: 80, y1: 280, x2: 80, y2: 46, stroke: "#8b93a7", "stroke-width": 2 });

    const scaleX = (value) => 80 + value * 80;
    const scaleY = (value) => 280 - value * 28;

    const y1 = m * 0.8 + b;
    const y2 = m * 6 + b;
    addSVGElement(svg, "line", {
      x1: scaleX(0.8), y1: scaleY(y1),
      x2: scaleX(6), y2: scaleY(y2),
      stroke: "#2f7cf6", "stroke-width": 4, "stroke-linecap": "round"
    });

    points.forEach(([x, y]) => {
      const pred = m * x + b;
      const error = y - pred;
      totalError += error ** 2;
      addSVGElement(svg, "line", {
        x1: scaleX(x), y1: scaleY(y), x2: scaleX(x), y2: scaleY(pred),
        stroke: "#dd4c3c", "stroke-width": 3, "stroke-dasharray": "5 5"
      });
      addSVGElement(svg, "circle", { cx: scaleX(x), cy: scaleY(y), r: 7, fill: "#172033" });
    });

    mseOut.textContent = (totalError / points.length).toFixed(2);
    stage.appendChild(svg);
  };

  slope.addEventListener("input", draw);
  intercept.addEventListener("input", draw);
  draw();
}

function initThresholdDemo() {
  const root = document.querySelector("[data-demo='threshold']");
  if (!root) return;

  const slider = root.querySelector("input[type='range']");
  const valueOut = root.querySelector("[data-threshold-value]");
  const stage = root.querySelector(".demo-stage");
  const accuracyOut = root.querySelector("[data-accuracy]");
  const precisionOut = root.querySelector("[data-precision]");
  const recallOut = root.querySelector("[data-recall]");

  const records = [
    { score: 0.93, actual: 1 }, { score: 0.89, actual: 1 }, { score: 0.84, actual: 0 }, { score: 0.77, actual: 1 },
    { score: 0.69, actual: 0 }, { score: 0.62, actual: 1 }, { score: 0.58, actual: 0 }, { score: 0.51, actual: 1 },
    { score: 0.44, actual: 0 }, { score: 0.31, actual: 0 }, { score: 0.25, actual: 1 }, { score: 0.14, actual: 0 }
  ];

  const draw = () => {
    const threshold = Number(slider.value) / 100;
    valueOut.textContent = threshold.toFixed(2);

    let tp = 0;
    let fp = 0;
    let tn = 0;
    let fn = 0;

    stage.innerHTML = "";
    const svg = createSVG(620, 320);
    addSVGElement(svg, "rect", { x: 40, y: 24, width: 540, height: 250, rx: 18, fill: "rgba(255,255,255,0.65)" });
    addSVGElement(svg, "line", { x1: 80, y1: 240, x2: 540, y2: 240, stroke: "#8b93a7", "stroke-width": 2 });
    addSVGElement(svg, "line", { x1: 80, y1: 240, x2: 80, y2: 55, stroke: "#8b93a7", "stroke-width": 2 });
    const thresholdX = 80 + threshold * 460;
    addSVGElement(svg, "line", { x1: thresholdX, y1: 55, x2: thresholdX, y2: 240, stroke: "#e79c26", "stroke-width": 3, "stroke-dasharray": "8 8" });
    addSVGElement(svg, "text", { x: thresholdX + 8, y: 74, fill: "#5f6779", "font-size": 14, "font-family": "IBM Plex Sans" }).textContent = "threshold";

    records.forEach((item, index) => {
      const x = 80 + item.score * 460;
      const y = 220 - index * 12;
      const predicted = item.score >= threshold ? 1 : 0;
      if (predicted === 1 && item.actual === 1) tp += 1;
      if (predicted === 1 && item.actual === 0) fp += 1;
      if (predicted === 0 && item.actual === 0) tn += 1;
      if (predicted === 0 && item.actual === 1) fn += 1;
      const color = predicted === item.actual ? "#1f9d63" : "#dd4c3c";
      const stroke = item.actual === 1 ? "#172033" : "#ffffff";
      addSVGElement(svg, "circle", { cx: x, cy: y, r: 8, fill: color, stroke, "stroke-width": 2 });
    });

    const accuracy = (tp + tn) / records.length;
    const precision = tp / Math.max(tp + fp, 1);
    const recall = tp / Math.max(tp + fn, 1);
    accuracyOut.textContent = `${(accuracy * 100).toFixed(0)}%`;
    precisionOut.textContent = `${(precision * 100).toFixed(0)}%`;
    recallOut.textContent = `${(recall * 100).toFixed(0)}%`;
    stage.appendChild(svg);
  };

  slider.addEventListener("input", draw);
  draw();
}

function initTreeDemo() {
  const root = document.querySelector("[data-demo='tree']");
  if (!root) return;

  const buttons = root.querySelectorAll("[data-feature]");
  const stage = root.querySelector(".demo-stage");
  const scoreOut = root.querySelector("[data-impurity-drop]");
  const explanation = root.querySelector("[data-tree-explanation]");

  const options = {
    income: { drop: 0.31, text: "Income makes the left and right groups much purer, so it is the strongest first split." },
    debt: { drop: 0.18, text: "Debt helps, but each side still mixes approvals and denials more than the income split." },
    tenure: { drop: 0.08, text: "Tenure barely separates the labels, so the split is weak." }
  };

  const draw = (feature) => {
    const option = options[feature];
    scoreOut.textContent = option.drop.toFixed(2);
    explanation.textContent = option.text;
    stage.innerHTML = "";
    const svg = createSVG(620, 320);
    addSVGElement(svg, "rect", { x: 38, y: 24, width: 545, height: 250, rx: 18, fill: "rgba(255,255,255,0.65)" });

    addSVGElement(svg, "circle", { cx: 310, cy: 70, r: 30, fill: "#172033" });
    addSVGElement(svg, "text", { x: 278, y: 76, fill: "#ffffff", "font-size": 14, "font-family": "IBM Plex Sans" }).textContent = feature;
    addSVGElement(svg, "line", { x1: 290, y1: 98, x2: 205, y2: 155, stroke: "#7d53d6", "stroke-width": 4 });
    addSVGElement(svg, "line", { x1: 330, y1: 98, x2: 415, y2: 155, stroke: "#7d53d6", "stroke-width": 4 });

    addSVGElement(svg, "rect", { x: 120, y: 155, width: 150, height: 82, rx: 18, fill: "#e8ddff", stroke: "#7d53d6" });
    addSVGElement(svg, "rect", { x: 350, y: 155, width: 150, height: 82, rx: 18, fill: "#f8e3f0", stroke: "#c44683" });
    addSVGElement(svg, "text", { x: 160, y: 190, fill: "#172033", "font-size": 14, "font-family": "IBM Plex Sans" }).textContent = "Mostly approve";
    addSVGElement(svg, "text", { x: 387, y: 190, fill: "#172033", "font-size": 14, "font-family": "IBM Plex Sans" }).textContent = "Mostly deny";

    addSVGElement(svg, "text", { x: 144, y: 216, fill: "#5f6779", "font-size": 12, "font-family": "IBM Plex Sans" }).textContent = feature === "income" ? "clean split" : "mixed labels";
    addSVGElement(svg, "text", { x: 383, y: 216, fill: "#5f6779", "font-size": 12, "font-family": "IBM Plex Sans" }).textContent = feature === "income" ? "few mistakes" : "more uncertainty";
    stage.appendChild(svg);
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((item) => item.classList.remove("correct"));
      button.classList.add("correct");
      draw(button.dataset.feature);
    });
  });

  if (buttons[0]) {
    buttons[0].classList.add("correct");
    draw(buttons[0].dataset.feature);
  }
}

function initKMeansDemo() {
  const root = document.querySelector("[data-demo='kmeans']");
  if (!root) return;

  const slider = root.querySelector("input[type='range']");
  const stage = root.querySelector(".demo-stage");
  const label = root.querySelector("[data-k-value]");
  const summary = root.querySelector("[data-k-summary]");

  const pointSets = {
    2: {
      centroids: [[170, 118], [418, 190]],
      summary: "With K = 2, the model forces two broad groups. Useful if you only need coarse segmentation.",
      groups: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    },
    3: {
      centroids: [[150, 110], [300, 228], [458, 118]],
      summary: "With K = 3, the segments line up with three natural behavior clusters in the toy data.",
      groups: [0, 0, 0, 0, 1, 1, 2, 2, 2, 1, 1, 2]
    },
    4: {
      centroids: [[138, 105], [268, 228], [398, 152], [482, 90]],
      summary: "With K = 4, the model starts carving finer groups. This can be useful, but may over-segment.",
      groups: [0, 0, 0, 1, 1, 1, 2, 2, 3, 2, 1, 3]
    }
  };
  const points = [
    [110, 84], [146, 106], [182, 92], [180, 146],
    [240, 210], [280, 248], [366, 176], [406, 194],
    [462, 86], [324, 232], [260, 180], [500, 120]
  ];
  const palette = ["#2d78d4", "#19895d", "#c44683", "#7d53d6"];

  const draw = () => {
    const k = slider.value;
    const option = pointSets[k];
    label.textContent = k;
    summary.textContent = option.summary;
    stage.innerHTML = "";
    const svg = createSVG(620, 320);
    addSVGElement(svg, "rect", { x: 36, y: 24, width: 548, height: 250, rx: 18, fill: "rgba(255,255,255,0.65)" });
    points.forEach((point, index) => {
      const color = palette[option.groups[index]];
      addSVGElement(svg, "circle", { cx: point[0], cy: point[1], r: 9, fill: color, opacity: 0.85 });
    });
    option.centroids.forEach((centroid, index) => {
      addSVGElement(svg, "rect", { x: centroid[0] - 10, y: centroid[1] - 10, width: 20, height: 20, rx: 6, fill: "#172033", stroke: palette[index], "stroke-width": 4 });
    });
    stage.appendChild(svg);
  };

  slider.addEventListener("input", draw);
  draw();
}

function initForestDemo() {
  const root = document.querySelector("[data-demo='forest']");
  if (!root) return;

  const slider = root.querySelector("input[type='range']");
  const treeCountOut = root.querySelector("[data-tree-count]");
  const agreementOut = root.querySelector("[data-agreement]");
  const stage = root.querySelector(".demo-stage");

  const draw = () => {
    const treeCount = Number(slider.value);
    treeCountOut.textContent = treeCount.toString();
    const agreement = clamp(58 + treeCount * 2.8, 62, 91);
    agreementOut.textContent = `${agreement.toFixed(0)}%`;
    stage.innerHTML = "";
    const svg = createSVG(620, 320);
    addSVGElement(svg, "rect", { x: 36, y: 24, width: 548, height: 250, rx: 18, fill: "rgba(255,255,255,0.65)" });
    for (let i = 0; i < treeCount; i += 1) {
      const x = 84 + (i % 5) * 94;
      const y = 72 + Math.floor(i / 5) * 78;
      addSVGElement(svg, "line", { x1: x, y1: y, x2: x - 18, y2: y + 28, stroke: "#19895d", "stroke-width": 4 });
      addSVGElement(svg, "line", { x1: x, y1: y, x2: x + 18, y2: y + 28, stroke: "#19895d", "stroke-width": 4 });
      addSVGElement(svg, "line", { x1: x, y1: y + 15, x2: x, y2: y + 42, stroke: "#19895d", "stroke-width": 4 });
    }
    addSVGElement(svg, "rect", { x: 454, y: 94, width: 95, height: 110, rx: 18, fill: "#172033" });
    addSVGElement(svg, "text", { x: 474, y: 132, fill: "#ffffff", "font-size": 15, "font-family": "IBM Plex Sans" }).textContent = "majority";
    addSVGElement(svg, "text", { x: 476, y: 155, fill: "#ffffff", "font-size": 15, "font-family": "IBM Plex Sans" }).textContent = "vote";
    addSVGElement(svg, "text", { x: 474, y: 181, fill: "#d4f3dd", "font-size": 22, "font-family": "Space Grotesk" }).textContent = "churn";
    stage.appendChild(svg);
  };

  slider.addEventListener("input", draw);
  draw();
}

initConfidenceDemo();
initBestFitDemo();
initThresholdDemo();
initTreeDemo();
initKMeansDemo();
initForestDemo();
