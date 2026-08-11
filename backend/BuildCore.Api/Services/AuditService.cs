using BuildCore.Api.Data;
using BuildCore.Api.Models;

namespace BuildCore.Api.Services;

public class AuditService
{
    private readonly AppDbContext _context;
    public AuditService(AppDbContext context) => _context = context;

    public async Task RecordAsync(string action, string entity, string? entityId, string actor, string? message = null)
    {
        _context.AuditLogs.Add(new AuditLog { Action = action, Entity = entity, EntityId = entityId, Actor = actor, Message = message });
        await _context.SaveChangesAsync();
    }
}
