namespace BuildCore.Api.Models;
public class Equipment { public int Id { get; set; } public string Name { get; set; } = string.Empty; public string? Category { get; set; } public string? Status { get; set; } public int? ProjectId { get; set; } public Project? Project { get; set; } public DateOnly? LastServiceDate { get; set; } }
