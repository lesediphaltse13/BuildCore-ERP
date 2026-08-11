namespace BuildCore.Api.Models;
public class Employee { public int Id { get; set; } public string FullName { get; set; } = string.Empty; public string? Position { get; set; } public string? Phone { get; set; } public string? Skill { get; set; } public int? ProjectId { get; set; } public Project? Project { get; set; } }
