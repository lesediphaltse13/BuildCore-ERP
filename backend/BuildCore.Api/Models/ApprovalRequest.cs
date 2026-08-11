namespace BuildCore.Api.Models;

public class ApprovalRequest
{
    public int Id { get; set; }
    public string Module { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";
    public string? PayloadJson { get; set; }
    public string RequestedBy { get; set; } = "System";
    public DateTimeOffset RequestedAt { get; set; } = DateTimeOffset.UtcNow;
    public string? DecidedBy { get; set; }
    public DateTimeOffset? DecidedAt { get; set; }
}
