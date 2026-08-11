using BuildCore.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardAnalyticsService _dashboard;
    public DashboardController(IDashboardAnalyticsService dashboard) => _dashboard = dashboard;

    [HttpGet]
    public async Task<IActionResult> GetDashboard(CancellationToken cancellationToken)
    {
        var result = await _dashboard.GetExecutiveDashboardAsync(cancellationToken);
        return Ok(result);
    }
}
