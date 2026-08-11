namespace BuildCore.Api.Models;
public class Material { public int Id { get; set; } public string Name { get; set; } = string.Empty; public string? Unit { get; set; } public decimal Quantity { get; set; } public decimal ReorderLevel { get; set; } public int? ProjectId { get; set; } public Project? Project { get; set; } }
