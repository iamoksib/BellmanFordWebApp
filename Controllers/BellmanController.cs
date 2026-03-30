using Microsoft.AspNetCore.Mvc;
using BellmanFordWebApp.Models;
using System.Collections.Generic;
using System.Linq;

namespace BellmanFordWebApp.Controllers
{
    [Route("Bellman")]
    public class BellmanController : Controller
    {
        // Пример данных
        private static readonly List<Vertex> Vertices = new()
        {
            new Vertex { Name = "A" },
            new Vertex { Name = "B" },
            new Vertex { Name = "C" },
            new Vertex { Name = "D" }
        };

        private static readonly List<Edge> Edges = new()
        {
            new Edge { Source = "A", Destination = "B", Weight = 5 },
            new Edge { Source = "B", Destination = "C", Weight = 2 },
            new Edge { Source = "C", Destination = "D", Weight = 3 },
            new Edge { Source = "A", Destination = "D", Weight = 9 }
        };

        [HttpGet("FindPath")]
        public IActionResult FindPath(string start, string end)
        {
            var service = new BellmanFordService();
            service.Run(Vertices, Edges, start);

            var path = service.GetPath(start, end);
            var distance = service.Distances[end];

            if (double.IsPositiveInfinity(distance))
                return Json(new { success = false, message = "Путь не найден" });

            return Json(new
            {
                success = true,
                path = string.Join(" → ", path),
                distance
            });
        }

        [HttpGet("")]
        public IActionResult Index()
        {
            return View();
        }
    }
}
