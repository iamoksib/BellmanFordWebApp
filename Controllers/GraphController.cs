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
            ViewBag.Edges = input.Edges;
            ViewBag.StartVertex = input.StartVertex;

            return View(result);
        }
    }
}
