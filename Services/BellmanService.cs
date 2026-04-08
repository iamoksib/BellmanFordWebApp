using BellmanFordWebApp.Models;
using System.Collections.Generic;
using System.Linq;
using System.Diagnostics;

namespace BellmanFordWebApp.Services
{
    public class BellmanService
    {
        public List<OptimalPolicy> Run(List<Edge> edges, string startVertex)
        {
            // 🔹 DEBUG: Показываем входные данные
            Debug.WriteLine("========== НАЧАЛО ВЫПОЛНЕНИЯ ==========");
            Debug.WriteLine($"[INFO] Стартовая вершина: {startVertex}");
            Debug.WriteLine($"[INFO] Входных рёбер: {edges?.Count ?? 0}");
            
            if (edges != null)
            {
                Debug.WriteLine("[INFO] Входные рёбра:");
                foreach (var e in edges)
                    Debug.WriteLine($"  {e.Source} → {e.Destination} = {e.Weight}");
            }

            if (edges == null || edges.Count == 0)
            {
                Debug.WriteLine("[ERROR] Рёбра пустые!");
                return new List<OptimalPolicy>();
            }

            // 🔹 Создаём неориентированные рёбра
            var undirectedEdges = new List<Edge>();

            foreach (var edge in edges)
            {
                // Исходное ребро
                undirectedEdges.Add(new Edge
                {
                    Source = edge.Source,
                    Destination = edge.Destination,
                    Weight = edge.Weight
                });

                // Обратное ребро (если не петля)
                if (edge.Source != edge.Destination)
                {
                    undirectedEdges.Add(new Edge
                    {
                        Source = edge.Destination,
                        Destination = edge.Source,
                        Weight = edge.Weight
                    });
                }
            }

            // 🔹 DEBUG: Показываем рёбра после разворота
            Debug.WriteLine($"[INFO] Рёбер после разворота: {undirectedEdges.Count}");
            Debug.WriteLine("[INFO] Все рёбра (включая обратные):");
            foreach (var e in undirectedEdges)
                Debug.WriteLine($"  {e.Source} → {e.Destination} = {e.Weight}");

            // 🔹 Собираем все вершины
            var vertices = undirectedEdges
                .SelectMany(e => new[] { e.Source, e.Destination })
                .Distinct()
                .ToList();

            Debug.WriteLine($"[INFO] Вершин: {vertices.Count}");
            Debug.WriteLine($"[INFO] Вершины: {string.Join(", ", vertices)}");

            // 🔹 Инициализация
            var distances = vertices.ToDictionary(v => v, v => int.MaxValue);
            var predecessors = vertices.ToDictionary(v => v, v => (string?)null);

            if (vertices.Contains(startVertex))
            {
                distances[startVertex] = 0;
                Debug.WriteLine($"[INFO] Установлено расстояние 0 для стартовой вершины {startVertex}");
            }

            // 🔹 Алгоритм Беллмана-Форда
            for (int i = 1; i < vertices.Count; i++)
            {
                bool updated = false;

                foreach (var edge in undirectedEdges)
                {
                    if (distances[edge.Source] != int.MaxValue)
                    {
                        int newDist = distances[edge.Source] + edge.Weight;
                        if (newDist < distances[edge.Destination])
                        {
                            distances[edge.Destination] = newDist;
                            predecessors[edge.Destination] = edge.Source;
                            updated = true;
                            Debug.WriteLine($"[RELAX] {edge.Source} → {edge.Destination}: {distances[edge.Source]} + {edge.Weight} = {newDist}");
                        }
                    }
                }

                if (!updated)
                {
                    Debug.WriteLine("[INFO] Изменений нет, выходим раньше");
                    break;
                }
            }

            // 🔹 Формируем результат
            var result = new List<OptimalPolicy>();
            foreach (var vertex in vertices)
            {
                string path = GetPath(vertex, predecessors);
                result.Add(new OptimalPolicy
                {
                    Vertex = vertex,
                    Distance = distances[vertex] == int.MaxValue ? -1 : distances[vertex],
                    Predecessor = predecessors[vertex],
                    Path = path
                });
            }

            Debug.WriteLine("========== КОНЕЦ ВЫПОЛНЕНИЯ ==========");
            return result;
        }

        private string GetPath(string target, Dictionary<string, string?> predecessors)
        {
            var path = new List<string>();
            string? current = target;
            int safetyCounter = 0;

            while (current != null && predecessors.ContainsKey(current) && safetyCounter < 100)
            {
                path.Insert(0, current);
                current = predecessors[current];
                safetyCounter++;
            }

            return string.Join(" → ", path);
        }
    }
}