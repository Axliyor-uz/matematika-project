const en = {
  title: "Smart Math Board",
  tagline: "Write it, see it: graphs and 3D shapes",
  tools: {
    select: "Select / move", pen: "Pen", highlighter: "Highlighter", eraser: "Eraser", lasso: "Lasso",
    text: "Text box", pan: "Pan", undo: "Undo", redo: "Redo", delete: "Delete",
    eraserStroke: "Erase whole strokes", eraserPartial: "Erase part of a stroke", color: "Colour", width: "Thickness",
  },
  top: {
    back: "Back", theme: "Theme", dark: "Chalkboard", light: "Paper", panel: "Side panel", export: "Export", png: "PNG image", pdf: "PDF",
    share: "Share link", shareDone: "Read-only link copied", shareFail: "Could not create the link", typeEq: "Type an equation",
    demo: "Play demo", newPage: "New page", closePage: "Close page", page: "Page", clear: "Clear page", fit: "Reset view",
    readOnly: "Read-only view", copy: "Edit a copy",
  },
  ai: {
    open: "AI helper", recognize: "Recognize math", plot: "Plot", make3d: "Make 3D", cleanup: "Clean up shape", explain: "Explain step",
    nothing: "Draw something first, or lasso it.", noMath: "Nothing to plot yet. Recognize the math first.", noShape: "No shape found in the selection.",
    working: "Reading…",
  },
  chip: {
    title: "Is this right?", confidence: "Confidence", lowConfidence: "I'm not sure. Best guess:", edit: "Edit", typeInstead: "Type it instead",
    confirm: "Plot it", cancel: "Cancel", unavailable: "Handwriting recognition is not set up on this server. Type the math instead.",
    placeholder: "y = x^2 - 3", failed: "Could not read it. Type the math instead.", invalid: "I can't graph this one. Check the formula.",
    rateLimited: "Too many requests. Wait a minute and try again.",
  },
  graph: {
    title: "Graph", params: "Parameters", play: "Animate", pause: "Pause", add: "Add equation", remove: "Remove",
    root: "root", min: "minimum", max: "maximum", intersection: "intersection", pin: "Pin to side panel", reset: "Reset view",
    hide: "Show / hide", invalid: "Cannot graph this", min_: "min", max_: "max",
  },
  solid: {
    title: "3D shape", labels: "Letters", hidden: "Dashed hidden edges", plane: "Add plane", drawCut: "Draw cutting line", reset: "Reset view",
    measure: "Measure", dist: "Distance", angle: "Angle", clearMeasure: "Clear", pickPoints: "Pick 3 points on the shape (vertex, midpoint or third of an edge)",
    pickMeasure: "Pick 2 points for a distance, 3 for an angle", rotatePlane: "Rotate plane", rotateSolid: "Rotate shape",
    presets: "Ready-made sections", triangle: "Triangle", rectangle: "Rectangle", pentagon: "Pentagon", hexagon: "Hexagon",
    edge: "Edge a", removePlane: "Remove plane", delete: "Delete", solids: "Shape",
    names: { cube: "Cube", cuboid: "Cuboid", tetrahedron: "Tetrahedron", pyramid: "Pyramid", prism: "Prism" },
  },
  section: {
    title: "Cross-section", none: "The plane misses the shape.", point: "The plane only touches a corner.", segment: "The plane only touches an edge.",
    angles: "Angles", sides: "Sides", area: "Area", shape: "Shape",
    triangle: "Triangle", quadrilateral: "Quadrilateral", pentagon: "Pentagon", hexagon: "Hexagon", polygon: "{n}-gon",
    equilateral: "equilateral triangle", isosceles: "isosceles triangle", right: "right triangle", scalene: "scalene triangle",
    square: "square", rectangle: "rectangle", rhombus: "rhombus", parallelogram: "parallelogram", trapezoid: "trapezoid",
    regular: "regular {name}", irregular: "{name}",
  },
  panel: { title: "Pinned", empty: "Pin a graph or a shape and it stays here.", insert: "Put on the board", remove: "Remove", pinNote: "Pin selection" },
  explain: {
    title: "Explain step", offline: "Offline summary (no AI key on this server)", roots: "Roots (where y = 0)", min: "Lowest point", max: "Highest point",
    params: "Move the slider {names} and watch how the curve changes.", none: "none on screen", cross: "The curves cross at", close: "Close",
    solids: "Which shape?", noGraph: "Plot an equation first, then ask me to explain it.",
  },
  text: { placeholder: "Type here…" },
  demo: { running: "Demo running…", stop: "Stop", intro: "Watch the board: handwriting becomes graphs, a sketch becomes a 3D cube." },
  empty: { hint: "Write or draw with a pen, finger or mouse.", demo: "See a demo" },
  errors: { storage: "Autosave is unavailable" },
};
export type BoardDictionary = typeof en;
export default en;
