using BuildCore.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SystemController : ControllerBase
{
    private readonly AppDbContext _context;
    public SystemController(AppDbContext context) { _context = context; }

    [HttpGet("readiness")]
    public async Task<IActionResult> Readiness()
    {
        var canConnect = await _context.Database.CanConnectAsync();
        return Ok(new
        {
            status = canConnect ? "ready" : "degraded",
            database = canConnect ? "connected" : "unavailable",
            timestamp = DateTimeOffset.UtcNow,
            qualityProfile = "BuildCore Enterprise FURPS+ baseline"
        });
    }
}
