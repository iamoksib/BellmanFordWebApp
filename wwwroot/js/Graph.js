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

// ----------------- Добавление рёбер -----------------
document.getElementById('addEdge').addEventListener('click', () => {
    const start = document.getElementById('edgeStart').value.trim();
    const end = document.getElementById('edgeEnd').value.trim();
    const weight = parseFloat(document.getElementById('edgeWeight').value);

    if (!start || !end || isNaN(weight)) {
        alert("Пожалуйста, заполните все поля и введите корректный вес");
        return;
    }

    // Удаляем старое ребро (если есть) и добавляем новое
    edges = edges.filter(e => !(e.source === start && e.destination === end));
    edges.push({ source: start, destination: end, weight });

    // Обновляем список в интерфейсе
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

// ----------------- Генерация позиций -----------------
function generateRandomPositions(verticesList, width, height, minDistance = 20) {
    const newPositions = {};
    for (const v of verticesList) {
        let valid = false, x, y;
        while (!valid) {
            x = Math.random() * (width - 2 * radius) + radius;
            y = Math.random() * (height - 2 * radius) + radius;
            valid = true;
            for (const other in positions) {
                const dx = x - positions[other].x, dy = y - positions[other].y;
                if (Math.sqrt(dx*dx + dy*dy) < minDistance + radius * 2) valid = false;
            }
            for (const other of Object.keys(newPositions)) {
                const dx = x - newPositions[other].x, dy = y - newPositions[other].y;
                if (Math.sqrt(dx*dx + dy*dy) < minDistance + radius * 2) valid = false;
            }
        }
        newPositions[v] = { x, y };
    }
    return newPositions;
}

// ----------------- 🔥 ЗАПУСК ГРАФА (отправка на сервер) -----------------
document.getElementById('runGraph').addEventListener('click', async () => {
    const verticesStr = document.getElementById('verticesInput').value;
    vertices = verticesStr.split(',').map(v => v.trim());
    const startVertex = document.getElementById('startVertexInput').value.trim() || vertices[0];

    // Загружаем/генерируем позиции
    loadPositions();
    const missingVertices = vertices.filter(v => !positions[v]);
    if (missingVertices.length > 0) {
        const newPositions = generateRandomPositions(missingVertices, width, height, 20);
        positions = { ...positions, ...newPositions };
    }

    // 🔹 Формируем данные для отправки на сервер
    const formData = new URLSearchParams();
    formData.append('StartVertex', startVertex);
    
    edges.forEach((edge, index) => {
        // ✅ Ключевой момент: имена полей для модель-байдинга ASP.NET
        formData.append(`Edges[${index}].Source`, edge.source);
        formData.append(`Edges[${index}].Destination`, edge.destination);
        formData.append(`Edges[${index}].Weight`, edge.weight);
    });

    try {
        resultBox.innerHTML = '<em>Вычисление...</em>';
        
        // 🔹 Отправляем POST-запрос на сервер
       const response = await fetch('/Graph/Result', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString()
});

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        // 🔹 Получаем HTML-ответ и отображаем его
        const html = await response.text();
        
        // Создаём временный контейнер для парсинга ответа
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newResult = doc.querySelector('.table-bordered')?.outerHTML || 
                         doc.querySelector('table')?.outerHTML ||
                         html;
        
        resultBox.innerHTML = `<h4>Результат с сервера:</h4>${newResult}`;
        drawGraph();
        
    } catch (error) {
        console.error('Ошибка при запросе:', error);
        resultBox.innerHTML = `<span style="color:red">❌ Ошибка: ${error.message}</span>`;
    }
});

// ----------------- 🎨 Рисование графа (чёрно-белое оформление) -----------------
function drawGraph(pathVertices = [], pathEdges = []) {
    ctx.clearRect(0, 0, width, height);
    
    // 🔹 Сначала рисуем рёбра (чтобы были под вершинами)
    edges.forEach(e => {
        const from = positions[e.source], to = positions[e.destination];
        if (!from || !to) return;

        const isPathEdge = pathEdges.some(pe => 
            (pe.source === e.source && pe.destination === e.destination) ||
            (pe.source === e.destination && pe.destination === e.source)
        );

        ctx.beginPath();
        if (isPathEdge) {
            // Рёбра в пути: чёрные, пунктирные
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 3;
        } else {
            // Обычные рёбра: чёрные, сплошные
            ctx.setLineDash([]);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 2;
        }
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
    });

    // 🔹 Затем рисуем вершины
    vertices.forEach(v => {
        const pos = positions[v];
        if (!pos) return;

        const isInPath = pathVertices.includes(v);

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, 2 * Math.PI);

        // Заливка: белая для всех вершин
        ctx.fillStyle = "white";
        ctx.fill();

        // Обводка
        if (isInPath) {
            // Вершина в пути (включая стартовую/конечную): чёрная пунктирная обводка
            ctx.setLineDash([5, 3]);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 3;
        } else {
            // Вершина не в пути: чёрная сплошная обводка
            ctx.setLineDash([]);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 2;
        }
        ctx.stroke();
        ctx.setLineDash([]); // Сброс пунктира для следующих элементов

        // Подпись вершины (чёрный текст)
        ctx.fillStyle = "black";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(v, pos.x, pos.y);
    });
}

// ----------------- Поиск пути (клиентский, для отображения) -----------------
document.getElementById('findPath').addEventListener('click', () => {
    const start = document.getElementById('startVertexInput').value.trim();
    const end = document.getElementById('endVertexInput').value.trim();

    if (!start || !end) { alert("Введите обе вершины!"); return; }
    if (!vertices.includes(start) || !vertices.includes(end)) { alert("Вершина не в списке!"); return; }
    if (edges.length === 0) { alert("Добавьте рёбра!"); return; }

    // 🔹 Создаём неориентированные рёбра для поиска
    const undirectedEdges = [];
    edges.forEach(e => {
        undirectedEdges.push({ source: e.source, destination: e.destination, weight: e.weight });
        if (e.source !== e.destination) {
            undirectedEdges.push({ source: e.destination, destination: e.source, weight: e.weight });
        }
    });

    const { dist, pred } = bellmanFord(vertices, undirectedEdges, start);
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

// ----------------- Алгоритм Беллмана-Форда (клиентский) -----------------
function bellmanFord(vertices, edges, start) {
    const dist = {}, pred = {};
    vertices.forEach(v => { dist[v] = Infinity; pred[v] = null; });
    dist[start] = 0;

    for (let i = 0; i < vertices.length - 1; i++) {
        let updated = false;
        edges.forEach(e => {
            if (dist[e.source] !== Infinity && dist[e.source] + e.weight < dist[e.destination]) {
                dist[e.destination] = dist[e.source] + e.weight;
                pred[e.destination] = e.source;
                updated = true;
            }
        });
        if (!updated) break;
    }
    return { dist, pred };
}

function getPath(pred, start, end) {
    const path = [];
    let current = end;
    while (current !== null && path.length < 100) {
        path.unshift(current);
        current = pred[current];
    }
    return path;
}

function getPathEdges(path) {
    const list = [];
    for (let i = 0; i < path.length - 1; i++)
        list.push({ source: path[i], destination: path[i+1] });
    return list;
}

// ----------------- Перетаскивание вершин -----------------
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    for (const v of vertices) {
        const pos = positions[v];
        if (Math.sqrt((mx-pos.x)**2 + (my-pos.y)**2) <= radius) {
            draggingVertex = v;
            break;
        }
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!draggingVertex) return;
    const rect = canvas.getBoundingClientRect();
    let mx = e.clientX - rect.left, my = e.clientY - rect.top;
    mx = Math.max(radius, Math.min(width - radius, mx));
    my = Math.max(radius, Math.min(height - radius, my));
    positions[draggingVertex] = { x: mx, y: my };
    drawGraph();
});

canvas.addEventListener('mouseup', () => { draggingVertex = null; savePositions(); });
canvas.addEventListener('mouseleave', () => { draggingVertex = null; savePositions(); });

// ----------------- Сброс -----------------
document.getElementById('resetGraph').addEventListener('click', () => {
    vertices = []; edges = []; positions = {};
    edgesListEl.innerHTML = ''; resultBox.innerHTML = '';
    localStorage.removeItem('graphPositions');
    drawGraph();
});