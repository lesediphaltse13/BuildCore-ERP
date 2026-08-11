using BuildCore.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Services;

public class DashboardAnalyticsService : IDashboardAnalyticsService
{
    private readonly AppDbContext _context;
    public DashboardAnalyticsService(AppDbContext context) => _context = context;

    public async Task<object> GetExecutiveDashboardAsync(CancellationToken cancellationToken = default)
    {
        var projects = await _context.Projects.AsNoTracking().ToListAsync(cancellationToken);
        var employees = await _context.Employees.AsNoTracking().ToListAsync(cancellationToken);
        var equipment = await _context.Equipment.AsNoTracking().ToListAsync(cancellationToken);
        var materials = await _context.Materials.AsNoTracking().ToListAsync(cancellationToken);
        var incidents = await _context.SafetyIncidents.AsNoTracking().ToListAsync(cancellationToken);
        var documents = await _context.Documents.AsNoTracking().ToListAsync(cancellationToken);
        var notifications = await _context.Notifications.AsNoTracking().ToListAsync(cancellationToken);
        var approvals = await _context.ApprovalRequests.AsNoTracking().ToListAsync(cancellationToken);

        var totalBudget = projects.Sum(p => p.Budget);
        var budgetUsedEstimate = projects.Sum(p => p.Budget * p.ProgressPercentage / 100m);
        var totalEquipment = equipment.Count;
        var availableEquipment = totalEquipment == 0 ? 0 : Math.Round(equipment.Count(e => !new[] { "Breakdown", "Maintenance" }.Contains(e.Status ?? "")) * 100m / totalEquipment, 0);
        var lowStock = materials.Count(m => m.Quantity <= m.ReorderLevel);
        var ltiRecords = incidents
            .Where(i => (i.Title ?? "").Contains("LTI", StringComparison.OrdinalIgnoreCase) || (i.Title ?? "").Contains("Lost Time", StringComparison.OrdinalIgnoreCase) || (i.Severity ?? "").Equals("Critical", StringComparison.OrdinalIgnoreCase))
            .OrderByDescending(i => i.IncidentDate)
            .ToList();
        var daysWithoutLti = ltiRecords.Count == 0 ? 0 : Math.Max(0, (int)(DateTime.UtcNow - ltiRecords[0].IncidentDate).TotalDays);
        var openIncidents = incidents.Count(i => !(i.Status ?? "Open").Equals("Closed", StringComparison.OrdinalIgnoreCase));
        var pendingApprovals = approvals.Count(a => a.Status == "Pending");

        return new
        {
            kpis = new
            {
                activeProjects = projects.Count(p => p.Status == "Active"),
                delayedProjects = projects.Count(p => p.Status == "Delayed"),
                portfolioValue = totalBudget,
                budgetUtilisation = totalBudget == 0 ? 0 : Math.Round(budgetUsedEstimate * 100m / totalBudget, 0),
                workforceOnSite = 0,
                equipmentAvailability = availableEquipment,
                lowStockItems = lowStock,
                openIncidents,
                safetyAlerts = notifications.Count(n => n.Level == "danger" || n.Level == "critical"),
                daysWithoutLti,
                documents = documents.Count,
                pendingApprovals
            },
            generatedAt = DateTimeOffset.UtcNow,
            summary = $"{projects.Count(p => p.Status == "Active")} active project(s), {projects.Count(p => p.Status == "Delayed")} delayed project(s), {openIncidents} open safety incident(s), and {pendingApprovals} pending approval(s)."
        };
    }
}
