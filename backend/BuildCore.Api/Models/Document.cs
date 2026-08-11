namespace BuildCore.Api.Models;
public class Document { public int Id { get; set; } public int ProjectId { get; set; } public Project? Project { get; set; } public string Name { get; set; } = string.Empty; public string? DocumentType { get; set; } public string? FileUrl { get; set; } public string? Version { get; set; } public DateTime UploadedAt { get; set; } = DateTime.UtcNow; }
