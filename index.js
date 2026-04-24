const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/bfhl", (req, res) => {
  const data = req.body.data;

  const validEdges = new Set();
  const duplicate_edges = [];
  const invalid_entries = [];

  const graph = {};
  const childSet = new Set();

  data.forEach(item => {
    const trimmed = item.trim();

    if (!/^[A-Z]->[A-Z]$/.test(trimmed) || trimmed[0] === trimmed[3]) {
      invalid_entries.push(item);
      return;
    }

    if (validEdges.has(trimmed)) {
      if (!duplicate_edges.includes(trimmed)) {
        duplicate_edges.push(trimmed);
      }
      return;
    }

    validEdges.add(trimmed);

    const [parent, child] = trimmed.split("->");

    if (!graph[parent]) graph[parent] = [];
    graph[parent].push(child);

    childSet.add(child);
  });

  const nodes = new Set([...Object.keys(graph), ...childSet]);
  const roots = [...nodes].filter(n => !childSet.has(n));

  const hierarchies = [];
  let total_cycles = 0;

  function buildTree(node, visited = new Set()) {
    if (visited.has(node)) {
      return null;
    }

    visited.add(node);

    const children = graph[node] || {};
    const obj = {};

    const childList = graph[node] || [];

    if (childList.length === 0) {
      obj[node] = {};
      return obj;
    }

    obj[node] = {};

    for (let child of childList) {
      const subtree = buildTree(child, new Set(visited));
      if (subtree === null) {
        total_cycles++;
        return null;
      }
      Object.assign(obj[node], subtree);
    }

    return obj;
  }

  function getDepth(tree) {
    const key = Object.keys(tree)[0];
    const children = tree[key];

    if (Object.keys(children).length === 0) return 1;

    return 1 + Math.max(...Object.values(children).map(getDepth));
  }

  let largest_tree_root = "";
  let maxDepth = 0;
  let total_trees = 0;

  roots.forEach(root => {
    const tree = buildTree(root);

    if (!tree) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      total_cycles++;
      return;
    }

    const depth = getDepth(tree);

    total_trees++;

    if (depth > maxDepth || (depth === maxDepth && root < largest_tree_root)) {
      maxDepth = depth;
      largest_tree_root = root;
    }

    hierarchies.push({
      root,
      tree,
      depth
    });
  });

  res.json({
    user_id: "divyansh_24032005",
    email_id: "da7401@srmist.edu.in",
    college_roll_number: "RA2311003010685",
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  });
});

app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});