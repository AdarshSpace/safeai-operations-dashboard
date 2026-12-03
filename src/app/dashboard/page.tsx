
"use client";

import { useEffect, useState } from "react";

type UsageRecord = {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
};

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const services = Array.from(
    new Set(usageData.map((record) => record.service))
  ).sort();

  const filteredData =
    selectedService === "all"
      ? usageData
      : usageData.filter(
          (record) => record.service === selectedService
        );

  const totalRequests = filteredData.reduce(
    (total, record) => total + record.requests,
    0
  );

  const totalErrors = filteredData.reduce(
    (total, record) => total + record.errors,
    0
  );

  const errorRate =
    totalRequests > 0
      ? ((totalErrors / totalRequests) * 100).toFixed(2)
      : "0.00";

  const totalCost = filteredData.reduce(
    (total, record) =>
      total +
      (record.cost_usd >= 0 ? record.cost_usd : 0),
    0
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <p className="text-gray-600">Loading dashboard...</p>
      </main>
    );
  }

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
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Operations Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor service usage and performance.
          </p>
        </div>

        {/* Service Filter */}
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
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Requests
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {totalRequests.toLocaleString()}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Error Rate
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {errorRate}%
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Cost
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            ${totalCost.toFixed(2)}
          </h2>
        </div>
      </div>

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

                  <td className="p-4">{record.region}</td>

                  <td className="p-4">
                    {record.requests.toLocaleString()}
                  </td>

                  <td className="p-4">{record.errors}</td>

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
                    No records found for this service.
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
