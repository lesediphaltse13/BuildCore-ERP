using BuildCore.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuditController : ControllerBase
{
    private readonly AppDbContext _context;
    public AuditController(AppDbContext context) => _context = context;

    [HttpGet]
    public async Task<IActionResult> GetLogs(CancellationToken cancellationToken)
    {
        var logs = await _context.AuditLogs.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(500).ToListAsync(cancellationToken);
        return Ok(logs);
    }
}
