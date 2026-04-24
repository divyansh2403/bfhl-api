const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server is running 🚀");
});

app.post("/bfhl", (req, res) => {
    let data = req.body.data || [];

    data = data.map(e => e.trim());

    let validEdges = [];
    let invalidEntries = [];
    let duplicateEdges = [];
    let seen = new Set();

    function isValid(edge) {
        return /^[A-Z]->[A-Z]$/.test(edge) && edge[0] !== edge[3];
    }

    data.forEach(edge => {
        if (!isValid(edge)) {
            invalidEntries.push(edge);
        } else {
            if (seen.has(edge)) {
                if (!duplicateEdges.includes(edge)) duplicateEdges.push(edge);
            } else {
                seen.add(edge);
                validEdges.push(edge);
            }
        }
    });

    let graph = {};
    let reverse = {};
    let nodes = new Set();

    validEdges.forEach(edge => {
        let [p, c] = edge.split("->");

        if (!graph[p]) graph[p] = [];
        graph[p].push(c);

        if (!reverse[c]) reverse[c] = [];
        reverse[c].push(p);

        nodes.add(p);
        nodes.add(c);
    });

    function getComponent(start) {
        let stack = [start];
        let comp = new Set();

        while (stack.length) {
            let node = stack.pop();
            if (comp.has(node)) continue;

            comp.add(node);

            (graph[node] || []).forEach(n => stack.push(n));
            (reverse[node] || []).forEach(n => stack.push(n));
        }

        return comp;
    }

    function hasCycle(node, visited, stack) {
        if (!visited.has(node)) {
            visited.add(node);
            stack.add(node);

            for (let nei of (graph[node] || [])) {
                if (!visited.has(nei) && hasCycle(nei, visited, stack)) return true;
                if (stack.has(nei)) return true;
            }
        }
        stack.delete(node);
        return false;
    }

    function buildTree(node) {
        let obj = {};
        (graph[node] || []).forEach(child => {
            obj[child] = buildTree(child);
        });
        return obj;
    }

    function getDepth(node) {
        if (!graph[node]) return 1;
        return 1 + Math.max(...graph[node].map(getDepth));
    }

    let visitedGlobal = new Set();
    let hierarchies = [];
    let totalTrees = 0;
    let totalCycles = 0;
    let maxDepth = 0;
    let largestRoot = "";

    nodes.forEach(node => {
        if (visitedGlobal.has(node)) return;

        let comp = getComponent(node);
        comp.forEach(n => visitedGlobal.add(n));

        let compNodes = Array.from(comp);

        let childSet = new Set();
        compNodes.forEach(n => {
            (graph[n] || []).forEach(c => childSet.add(c));
        });

        let roots = compNodes.filter(n => !childSet.has(n));
        let root = roots.length ? roots.sort()[0] : compNodes.sort()[0];

        let visited = new Set();
        let stack = new Set();

        if (hasCycle(root, visited, stack)) {
            totalCycles++;
            hierarchies.push({
                root,
                tree: {},
                has_cycle: true
            });
        } else {
            let tree = {};
            tree[root] = buildTree(root);
            let depth = getDepth(root);

            totalTrees++;

            if (depth > maxDepth || (depth === maxDepth && (largestRoot === "" || root < largestRoot))) {
                maxDepth = depth;
                largestRoot = root;
            }

            hierarchies.push({
                root,
                tree,
                depth
            });
        }
    });

    res.json({
        user_id: "divyanshaggarwal_24032005",
        email_id: "da7401@srmist.edu.in",
        college_roll_number: "RA2311003010685",
        hierarchies,
        invalid_entries: invalidEntries,
        duplicate_edges: duplicateEdges,
        summary: {
            total_trees: totalTrees,
            total_cycles: totalCycles,
            largest_tree_root: largestRoot
        }
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});