
"use client";

import { useEffect, useState } from "react";

import {
  filterUsageData,
  calculateMetrics,
  generatePerformanceInsights,
  type UsageRecord,
} from "@/lib/analytics";

type QualitySummary = {
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  duplicateRecords: number;
  negativeCostRecords: number;
  missingLatencyRecords: number;
};

type ApiResponse = {
  data: UsageRecord[];
  quality: QualitySummary;
};

export default function DashboardPage() {
  const [usageData, setUsageData] = useState<UsageRecord[]>([]);
  const [quality, setQuality] = useState<QualitySummary | null>(null);

  const [selectedService, setSelectedService] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 1. Fetch API data
  useEffect(() => {
    async function fetchUsageData() {
      try {
        const response = await fetch("/api/usage", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch usage data");
        }

        const result: ApiResponse = await response.json();

        setUsageData(result.data);
        setQuality(result.quality);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchUsageData();
  }, []);

  // 2. Available services
  const services = Array.from(
    new Set(usageData.map((record) => record.service))
  ).sort();

  // 3. Filter records
  const filteredData = filterUsageData(usageData, {
    selectedService,
    searchTerm,
    startDate,
    endDate,
  });

  // 4. Calculate metrics
  const {
    totalRequests,
    errorRate,
    totalCost,
  } = calculateMetrics(filteredData);

  // 5. Generate performance insights
  const performanceInsights =
    generatePerformanceInsights(filteredData);

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <p className="text-gray-600">
          Loading dashboard...
        </p>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <p className="text-red-600">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Operations Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor service usage and performance.
          </p>
        </div>

        {/* Filters */}
        <section className="rounded-xl border bg-white p-5 shadow-sm">

          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Filters
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

            {/* Service Dropdown */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="service-filter"
                className="text-sm font-medium text-gray-700"
              >
                Filter by service
              </label>

              <select
                id="service-filter"
                value={selectedService}
                onChange={(event) =>
                  setSelectedService(event.target.value)
                }
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 outline-none focus:border-blue-500"
              >
                <option value="all">All Services</option>

                {services.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Search */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="service-search"
                className="text-sm font-medium text-gray-700"
              >
                Search service
              </label>

              <input
                id="service-search"
                type="text"
                placeholder="Search service..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 outline-none focus:border-blue-500"
              />
            </div>

            {/* Start Date */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="start-date"
                className="text-sm font-medium text-gray-700"
              >
                Start date
              </label>

              <input
                id="start-date"
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) =>
                  setStartDate(event.target.value)
                }
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 outline-none focus:border-blue-500"
              />
            </div>

            {/* End Date */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="end-date"
                className="text-sm font-medium text-gray-700"
              >
                End date
              </label>

              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) =>
                  setEndDate(event.target.value)
                }
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 outline-none focus:border-blue-500"
              />
            </div>

            {/* Reset Filters */}
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedService("all");
                  setSearchTerm("");
                  setStartDate("");
                  setEndDate("");
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-100"
              >
                Reset Filters
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-500">
            Showing {filteredData.length} of {usageData.length} records
          </p>
        </section>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

        {/* Total Requests */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Requests
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {totalRequests.toLocaleString()}
          </h2>
        </div>

        {/* Error Rate */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Error Rate
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {errorRate.toFixed(2)}%
          </h2>
        </div>

        {/* Total Cost */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Cost
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            ${totalCost.toFixed(2)}
          </h2>
        </div>
      </div>

      {/* Performance Insights */}
      <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">

        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Performance Insights
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Automatic detection of increasing error rates and latency.
          </p>
        </div>

        {performanceInsights.length > 0 ? (
          <div className="mt-4 space-y-3">

            {performanceInsights.map((insight, index) => (
              <div
                key={`${insight.service}-${insight.type}-${index}`}
                className="rounded-lg border border-red-200 bg-red-50 p-4"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">

                  <p className="font-semibold text-red-800">
                    {insight.service}
                  </p>

                  <span className="w-fit rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                    {insight.type === "error"
                      ? "Error Rate Warning"
                      : "Latency Warning"}
                  </span>
                </div>

                <p className="mt-2 text-sm text-red-700">
                  {insight.message}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-gray-600">
              No significant performance deterioration detected
              in the selected records.
            </p>
          </div>
        )}

        <p className="mt-4 text-xs text-gray-500">
          Error rate warning threshold: increase of at least
          2 percentage points. Latency warning threshold:
          increase of at least 20% in average reported P95 values.
        </p>
      </section>

      {/* Data Quality */}
      {quality && (
        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-900">
            Data Quality Summary
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-5">

            <div>
              <p className="text-sm text-gray-500">
                Original Records
              </p>
              <p className="mt-1 text-xl font-semibold">
                {quality.totalRecords}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Valid Records
              </p>
              <p className="mt-1 text-xl font-semibold">
                {quality.validRecords}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Duplicates Removed
              </p>
              <p className="mt-1 text-xl font-semibold">
                {quality.duplicateRecords}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Negative Costs
              </p>
              <p className="mt-1 text-xl font-semibold">
                {quality.negativeCostRecords}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Missing Latency
              </p>
              <p className="mt-1 text-xl font-semibold">
                {quality.missingLatencyRecords}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Usage Table */}
      <section className="mt-8 overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="border-b p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Service Performance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Showing {filteredData.length} records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Service</th>
                <th className="p-4">Region</th>
                <th className="p-4">Requests</th>
                <th className="p-4">Errors</th>
                <th className="p-4">Latency</th>
                <th className="p-4">Cost</th>
              </tr>
            </thead>

            <tbody>
              {filteredData.map((record, index) => (
                <tr
                  key={`${record.date}-${record.service}-${record.region}-${index}`}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap p-4">
                    {record.date}
                  </td>

                  <td className="p-4 font-medium text-gray-900">
                    {record.service}
                  </td>

                  <td className="p-4">
                    {record.region}
                  </td>

                  <td className="p-4">
                    {record.requests.toLocaleString()}
                  </td>

                  <td className="p-4">
                    {record.errors}
                  </td>

                  <td className="p-4">
                    {record.p95_ms !== null
                      ? `${record.p95_ms} ms`
                      : "N/A"}
                  </td>

                  <td className="p-4">
                    <span
                      className={
                        record.cost_usd < 0
                          ? "text-red-600"
                          : "text-gray-900"
                      }
                    >
                      ${record.cost_usd.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-gray-500"
                  >
                    No records match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
