namespace BellmanFordWebApp.Models
{
    public class Edge
    {
        public string Source { get; set; } = string.Empty;
        public string Destination { get; set; } = string.Empty;
        public int Weight { get; set; }
    }
    // public class Vertex
    // {
    //     public string Name { get; set; } = string.Empty;
    // }
}
