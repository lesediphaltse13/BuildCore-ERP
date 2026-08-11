namespace BuildCore.Api.Services;

public interface IDashboardAnalyticsService
{
    Task<object> GetExecutiveDashboardAsync(CancellationToken cancellationToken = default);
}
