using BellmanFordWebApp.Models;
using System.Collections.Generic;
using System.Linq;

namespace BellmanFordWebApp.Services
{
    public class BellmanService
    {
        public List<OptimalPolicy> Run(List<Edge> edges, string startVertex)
        {
            var vertices = edges.SelectMany(e => new[] { e.Source, e.Destination }).Distinct().ToList();
            var distances = vertices.ToDictionary(v => v, v => int.MaxValue);
            var predecessors = vertices.ToDictionary(v => v, v => (string?)null);

            distances[startVertex] = 0;

            for (int i = 1; i < vertices.Count; i++)
            {
                bool updated = false;

                foreach (var edge in edges)
                {
                    if (distances[edge.Source] != int.MaxValue)
                    {
                        int newDist = distances[edge.Source] + edge.Weight;
                        if (newDist < distances[edge.Destination])
                        {
                            distances[edge.Destination] = newDist;
                            predecessors[edge.Destination] = edge.Source;
                            updated = true;
                        }
                    }
                }

                if (!updated)
                    break;
            }

            var result = new List<OptimalPolicy>();
            foreach (var vertex in vertices)
            {
                string path = GetPath(vertex, predecessors, startVertex);
                result.Add(new OptimalPolicy
                {
                    Vertex = vertex,
                    Distance = distances[vertex],
                    Predecessor = predecessors[vertex],
                    Path = path
                });
            }

            return result;
        }

        private string GetPath(string target, Dictionary<string, string?> predecessors, string start)
        {
            var path = new List<string>();
            string? current = target;
            while (current != null)
            {
                path.Insert(0, current);
                current = predecessors[current];
            }
            return string.Join(" → ", path);
        }
    }
}
