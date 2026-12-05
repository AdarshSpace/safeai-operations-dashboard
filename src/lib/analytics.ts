
export type UsageRecord = {
    date: string;
    service: string;
    region: string;
    requests: number;
    errors: number;
    p95_ms: number | null;
    cost_usd: number;
  };
  
  export type FilterOptions = {
    selectedService: string;
    searchTerm: string;
    startDate: string;
    endDate: string;
  };
  
  export type Metrics = {
    totalRequests: number;
    totalErrors: number;
    errorRate: number;
    totalCost: number;
  };
  
  type DailyMetrics = {
    date: string;
    requests: number;
    errors: number;
    latencyValues: number[];
  };
  
  export type PerformanceInsight = {
    service: string;
    type: "error" | "latency";
    previousValue: number;
    currentValue: number;
    message: string;
  };
  
  // 1. Filter usage records
  export function filterUsageData(
    usageData: UsageRecord[],
    filters: FilterOptions
  ): UsageRecord[] {
    const {
      selectedService,
      searchTerm,
      startDate,
      endDate,
    } = filters;
  
    return usageData.filter((record) => {
      const matchesService =
        selectedService === "all" ||
        record.service === selectedService;
  
      const matchesSearch = record.service
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());
  
      const matchesStartDate =
        !startDate || record.date >= startDate;
  
      const matchesEndDate =
        !endDate || record.date <= endDate;
  
      return (
        matchesService &&
        matchesSearch &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }
  
  // 2. Calculate dashboard metrics
  export function calculateMetrics(
    records: UsageRecord[]
  ): Metrics {
    const totalRequests = records.reduce(
      (total, record) => total + record.requests,
      0
    );
  
    const totalErrors = records.reduce(
      (total, record) => total + record.errors,
      0
    );
  
    const errorRate =
      totalRequests > 0
        ? (totalErrors / totalRequests) * 100
        : 0;
  
    const totalCost = records.reduce(
      (total, record) =>
        total +
        (record.cost_usd >= 0 ? record.cost_usd : 0),
      0
    );
  
    return {
      totalRequests,
      totalErrors,
      errorRate,
      totalCost,
    };
  }
  
  // 3. Generate performance insights
  export function generatePerformanceInsights(
    records: UsageRecord[]
  ): PerformanceInsight[] {
    const insights: PerformanceInsight[] = [];
  
    const services = Array.from(
      new Set(records.map((record) => record.service))
    );
  
    services.forEach((service) => {
      const serviceRecords = records.filter(
        (record) => record.service === service
      );
  
      // Group records by date
      const dailyMetricsMap = new Map<
        string,
        DailyMetrics
      >();
  
      serviceRecords.forEach((record) => {
        const existing = dailyMetricsMap.get(record.date);
  
        if (existing) {
          existing.requests += record.requests;
          existing.errors += record.errors;
  
          if (
            record.p95_ms !== null &&
            record.p95_ms >= 0
          ) {
            existing.latencyValues.push(record.p95_ms);
          }
        } else {
          dailyMetricsMap.set(record.date, {
            date: record.date,
            requests: record.requests,
            errors: record.errors,
            latencyValues:
              record.p95_ms !== null &&
              record.p95_ms >= 0
                ? [record.p95_ms]
                : [],
          });
        }
      });
  
      // Sort dates chronologically
      const dailyMetrics = Array.from(
        dailyMetricsMap.values()
      ).sort((a, b) =>
        a.date.localeCompare(b.date)
      );
  
      // At least two dates are required
      if (dailyMetrics.length < 2) {
        return;
      }
  
      // Split records into older and newer periods
      const midpoint = Math.floor(
        dailyMetrics.length / 2
      );
  
      const olderPeriod = dailyMetrics.slice(
        0,
        midpoint
      );
  
      const newerPeriod = dailyMetrics.slice(
        midpoint
      );
  
      // Calculate older period error rate
      const olderRequests = olderPeriod.reduce(
        (total, day) => total + day.requests,
        0
      );
  
      const olderErrors = olderPeriod.reduce(
        (total, day) => total + day.errors,
        0
      );
  
      const olderErrorRate =
        olderRequests > 0
          ? (olderErrors / olderRequests) * 100
          : null;
  
      // Calculate newer period error rate
      const newerRequests = newerPeriod.reduce(
        (total, day) => total + day.requests,
        0
      );
  
      const newerErrors = newerPeriod.reduce(
        (total, day) => total + day.errors,
        0
      );
  
      const newerErrorRate =
        newerRequests > 0
          ? (newerErrors / newerRequests) * 100
          : null;
  
      // Error rate warning: increase of 2 percentage points
      if (
        olderErrorRate !== null &&
        newerErrorRate !== null &&
        newerErrorRate - olderErrorRate >= 2
      ) {
        insights.push({
          service,
          type: "error",
          previousValue: olderErrorRate,
          currentValue: newerErrorRate,
          message: `Error rate increased from ${olderErrorRate.toFixed(
            2
          )}% to ${newerErrorRate.toFixed(2)}%.`,
        });
      }
  
      // Collect reported P95 latency measurements
      const olderLatencyValues = olderPeriod.flatMap(
        (day) => day.latencyValues
      );
  
      const newerLatencyValues = newerPeriod.flatMap(
        (day) => day.latencyValues
      );
  
      // Calculate average of reported P95 measurements
      const olderLatency =
        olderLatencyValues.length > 0
          ? olderLatencyValues.reduce(
              (a, b) => a + b,
              0
            ) / olderLatencyValues.length
          : null;
  
      const newerLatency =
        newerLatencyValues.length > 0
          ? newerLatencyValues.reduce(
              (a, b) => a + b,
              0
            ) / newerLatencyValues.length
          : null;
  
      // Latency warning: increase of at least 20%
      if (
        olderLatency !== null &&
        newerLatency !== null &&
        olderLatency > 0 &&
        (newerLatency - olderLatency) /
          olderLatency >=
          0.2
      ) {
        insights.push({
          service,
          type: "latency",
          previousValue: olderLatency,
          currentValue: newerLatency,
          message: `Average reported P95 latency increased from ${olderLatency.toFixed(
            2
          )} ms to ${newerLatency.toFixed(2)} ms.`,
        });
      }
    });
  
    return insights;
  }
  