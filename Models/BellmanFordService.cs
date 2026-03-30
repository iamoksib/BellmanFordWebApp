namespace BellmanFordWebApp.Models
{
    public class BellmanFordService
    {
        public Dictionary<string, double> Distances { get; private set; } = new();
        public Dictionary<string, string?> Predecessors { get; private set; } = new();

        public void Run(List<Vertex> vertices, List<Edge> edges, string start)
        {
            Distances = vertices.ToDictionary(v => v.Name, v => double.PositiveInfinity);
            Predecessors = vertices.ToDictionary(v => v.Name, v => (string?)null);
            Distances[start] = 0;

            for (int i = 0; i < vertices.Count - 1; i++)
            {
                foreach (var e in edges)
                {
                    if (Distances[e.Source] + e.Weight < Distances[e.Destination])
                    {
                        Distances[e.Destination] = Distances[e.Source] + e.Weight;
                        Predecessors[e.Destination] = e.Source;
                    }
                }
            }
        }

        public List<string> GetPath(string start, string target)
        {
            var path = new List<string>();
            var current = target;

            while (current != null)
            {
                path.Add(current);
                current = Predecessors[current];
            }

            path.Reverse();
            return path;
        }
    }
}
