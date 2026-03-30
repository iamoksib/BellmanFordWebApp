namespace BellmanFordWebApp.Models
{
    public class OptimalPolicy
    {
        public string Vertex { get; set; } = string.Empty;
        public int Distance { get; set; }
        public string? Predecessor { get; set; }
        public string Path { get; set; } = string.Empty;
    }
}
