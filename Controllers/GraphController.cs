using Microsoft.AspNetCore.Mvc;
using BellmanFordWebApp.Models;
using BellmanFordWebApp.Services;

namespace BellmanFordWebApp.Controllers
{
    public class GraphController : Controller
    {
        private readonly BellmanService _bellmanService;

        public GraphController()
        {
            _bellmanService = new BellmanService();
        }

        [HttpGet]
        public IActionResult Index()
        {
            return View(new GraphInput());
        }

       [HttpPost]
public IActionResult Result(GraphInput input)
{
    if (string.IsNullOrWhiteSpace(input.StartVertex) || input.Edges == null || input.Edges.Count == 0)
    {
        TempData["Error"] = "Введите стартовую вершину и хотя бы одно ребро.";
        return RedirectToAction("Index");
    }

    var result = _bellmanService.Run(input.Edges, input.StartVertex);
    
    // 🔹 Сериализация данных для JavaScript
    ViewBag.VerticesJson = System.Text.Json.JsonSerializer.Serialize(
        result.Select(r => r.Vertex).Distinct().ToList());
    
    ViewBag.PathsJson = System.Text.Json.JsonSerializer.Serialize(
        result.Select(r => new { 
            vertex = r.Vertex, 
            path = r.Path,
            distance = r.Distance 
        }).ToList());
    
    ViewBag.EdgesJson = System.Text.Json.JsonSerializer.Serialize(input.Edges);
    ViewBag.StartVertex = input.StartVertex;

    return View(result);
}
        [HttpGet("debug")]
        public IActionResult Debug()
        {
            var edges = new List<Edge>
    {
        new Edge { Source = "4", Destination = "1", Weight = 1 }
    };

            var service = new BellmanService();
            var result = service.Run(edges, "1");

            return Json(new
            {
                message = "Если видишь это — контроллер работает",
                result = result,
                pathTo4 = result.FirstOrDefault(r => r.Vertex == "4")
            });
        }
        [HttpGet("hello")]
        public IActionResult Hello()
        {
            return Content("GraphController работает! 🎉");
        }
    }
}
