namespace BuildCore.Api.Models;
public class SafetyIncident { public int Id { get; set; } public int ProjectId { get; set; } public Project? Project { get; set; } public string Title { get; set; } = string.Empty; public string? Severity { get; set; } public string? Description { get; set; } public DateTime IncidentDate { get; set; } = DateTime.UtcNow; public string? Status { get; set; } }
