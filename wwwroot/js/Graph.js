const canvas = document.getElementById('graphCanvas');
const ctx = canvas.getContext('2d');
const resultBox = document.getElementById('resultBox');
const edgesListEl = document.getElementById('edgesList');

let vertices = [];
let edges = [];
let positions = {};
const radius = 25;
const width = canvas.width;
const height = canvas.height;

// Перетаскивание вершин
let draggingVertex = null;

// ----------------- Сохранение и загрузка позиций -----------------
function savePositions() {
    localStorage.setItem('graphPositions', JSON.stringify(positions));
}

function loadPositions() {
    const saved = localStorage.getItem('graphPositions');
    if (saved) {
        const parsed = JSON.parse(saved);
        positions = {};
        vertices.forEach(v => {
            if (parsed[v]) positions[v] = parsed[v];
        });
    }
}

// ----------------- Добавление рёбер с перезаписью -----------------
document.getElementById('addEdge').addEventListener('click', () => {
    const start = document.getElementById('edgeStart').value.trim();
    const end = document.getElementById('edgeEnd').value.trim();
    const weight = parseFloat(document.getElementById('edgeWeight').value);

    if (!start || !end || isNaN(weight)) {
        alert("Пожалуйста, заполните все поля и введите корректный вес");
        return;
    }

    // Удаляем старое ребро между этими вершинами (если есть)
    edges = edges.filter(e => !(e.source === start && e.destination === end));

    // Добавляем новое ребро
    edges.push({ source: start, destination: end, weight });

    // Обновляем список рёбер в интерфейсе
    edgesListEl.innerHTML = '';
    edges.forEach(e => {
        const li = document.createElement('li');
        li.textContent = `${e.source} → ${e.destination} : ${e.weight}`;
        edgesListEl.appendChild(li);
    });

    document.getElementById('edgeStart').value = '';
    document.getElementById('edgeEnd').value = '';
    document.getElementById('edgeWeight').value = '';

    drawGraph();
});

// ----------------- Генерация случайных позиций -----------------
function generateRandomPositions(verticesList, width, height, minDistance = 20) {
    const newPositions = {};

    for (const v of verticesList) {
        let valid = false;
        let x, y;

        while (!valid) {
            x = Math.random() * (width - 2 * radius) + radius;
            y = Math.random() * (height - 2 * radius) + radius;

            valid = true;
            for (const other in positions) {
                const dx = x - positions[other].x;
                const dy = y - positions[other].y;
                if (Math.sqrt(dx*dx + dy*dy) < minDistance + radius * 2) valid = false;
            }
            for (const other of Object.keys(newPositions)) {
                const dx = x - newPositions[other].x;
                const dy = y - newPositions[other].y;
                if (Math.sqrt(dx*dx + dy*dy) < minDistance + radius * 2) valid = false;
            }
        }

        newPositions[v] = { x, y };
    }

    return newPositions;
}

// ----------------- Запуск графа -----------------
document.getElementById('runGraph').addEventListener('click', () => {
    const verticesStr = document.getElementById('verticesInput').value;
    vertices = verticesStr.split(',').map(v => v.trim());

    // Загружаем сохранённые позиции
    loadPositions();

    // Генерируем позиции для новых вершин
    const missingVertices = vertices.filter(v => !positions[v]);
    if (missingVertices.length > 0) {
        const newPositions = generateRandomPositions(missingVertices, width, height, 20);
        positions = { ...positions, ...newPositions };
    }

    resultBox.innerHTML = '';
    drawGraph();
});

// ----------------- Рисование графа -----------------
function drawGraph(pathEdges = []) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "black";
    ctx.fillStyle = "black";
    ctx.font = "bold 16px Arial";

    // Рёбра
    edges.forEach(e => {
        const from = positions[e.source];
        const to = positions[e.destination];
        if (!from || !to) return;

        const isPathEdge = pathEdges.some(pe => 
            (pe.source === e.source && pe.destination === e.destination) ||
            (pe.source === e.destination && pe.destination === e.source)
        );

        ctx.beginPath();
        if (isPathEdge) {
            ctx.setLineDash([8, 5]);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 4;
        } else {
            ctx.setLineDash([]);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 3;
        }
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
    });

    // Вершины с подписями
    vertices.forEach(v => {
        const pos = positions[v];
        if (!pos) return;

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = "black";
        ctx.fill();
        ctx.strokeStyle = "black";
        ctx.stroke();

        ctx.fillStyle = "white";
        ctx.fillText(v, pos.x - 5, pos.y + 5);
    });
}

// ----------------- Алгоритм Беллмана-Форда -----------------
function bellmanFord(vertices, edges, start) {
    const dist = {};
    const pred = {};
    vertices.forEach(v => { dist[v] = Infinity; pred[v] = null; });
    dist[start] = 0;

    for (let i = 0; i < vertices.length - 1; i++) {
        edges.forEach(e => {
            if (dist[e.source] + e.weight < dist[e.destination]) {
                dist[e.destination] = dist[e.source] + e.weight;
                pred[e.destination] = e.source;
            }
        });
    }

    return { dist, pred };
}

function getPath(pred, start, end) {
    const path = [];
    let current = end;
    while (current !== null) { path.unshift(current); current = pred[current]; }
    return path;
}

function getPathEdges(path) {
    const edgesList = [];
    for (let i = 0; i < path.length - 1; i++) {
        edgesList.push({ source: path[i], destination: path[i + 1] });
    }
    return edgesList;
}

// ----------------- Поиск пути -----------------
document.getElementById('findPath').addEventListener('click', () => {
    const start = document.getElementById('startVertexInput').value.trim();
    const end = document.getElementById('endVertexInput').value.trim();

    if (!start || !end) {
        alert("Пожалуйста, введите обе вершины!");
        return;
    }
    if (!vertices.includes(start) || !vertices.includes(end)) {
        alert("Стартовая или конечная вершина отсутствует в списке вершин!");
        return;
    }
    if (edges.length === 0) {
        alert("Сначала добавьте хотя бы одно ребро!");
        return;
    }

    const cleanEdges = edges.map(e => ({
        source: e.source.trim(),
        destination: e.destination.trim(),
        weight: Number(e.weight)
    }));

    const { dist, pred } = bellmanFord(vertices, cleanEdges, start);
    const path = getPath(pred, start, end);
    const distance = dist[end];

    if (!path.length || distance === Infinity) {
        resultBox.innerHTML = `<b>Путь не найден</b>`;
        drawGraph();
    } else {
        resultBox.innerHTML = `<b>Путь:</b> ${path.join(' → ')}<br><b>Расстояние:</b> ${distance}`;
        drawGraph(getPathEdges(path));
    }
});

// ----------------- Обработчики перетаскивания -----------------
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    for (const v of vertices) {
        const pos = positions[v];
        const dx = mouseX - pos.x;
        const dy = mouseY - pos.y;
        if (Math.sqrt(dx*dx + dy*dy) <= radius) {
            draggingVertex = v;
            break;
        }
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!draggingVertex) return;

    const rect = canvas.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;
    let mouseY = e.clientY - rect.top;

    mouseX = Math.max(radius, Math.min(width - radius, mouseX));
    mouseY = Math.max(radius, Math.min(height - radius, mouseY));

    positions[draggingVertex] = { x: mouseX, y: mouseY };
    drawGraph();
});

canvas.addEventListener('mouseup', () => { draggingVertex = null; savePositions(); });
canvas.addEventListener('mouseleave', () => { draggingVertex = null; savePositions(); });

// ----------------- Сброс графа -----------------
document.getElementById('resetGraph').addEventListener('click', () => {
    vertices = [];
    edges = [];
    positions = {};
    edgesListEl.innerHTML = '';
    resultBox.innerHTML = '';
    localStorage.removeItem('graphPositions');
    drawGraph();
});
