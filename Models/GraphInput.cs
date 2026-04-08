using System.Collections.Generic;

namespace BellmanFordWebApp.Models
{
    public class GraphInput
    {
        public string StartVertex { get; set; } = string.Empty;
        
        public List<Edge> Edges { get; set; } = new List<Edge>();
    }
}