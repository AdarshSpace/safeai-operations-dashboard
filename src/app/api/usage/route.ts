
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

type UsageRecord = {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
};

export async function GET() {
  try {
    const filePath = path.join(
      process.cwd(),
      "data",
      "service-usage.json"
    );

    const fileData = fs.readFileSync(filePath, "utf-8");
    const rawData = JSON.parse(fileData);

    if (!Array.isArray(rawData)) {
      throw new Error("Dataset must be an array");
    }

    const validRecords: UsageRecord[] = rawData.filter(
      (record): record is UsageRecord =>
        typeof record.date === "string" &&
        typeof record.service === "string" &&
        typeof record.region === "string" &&
        Number.isFinite(record.requests) &&
        Number.isFinite(record.errors) &&
        (record.p95_ms === null ||
          Number.isFinite(record.p95_ms)) &&
        Number.isFinite(record.cost_usd)
    );

    // Normalize service names
    const normalizedRecords = validRecords.map((record) => ({
      ...record,
      service: record.service.trim().toLowerCase(),
    }));

    // Remove only exact duplicate records
    const uniqueRecords = Array.from(
      new Map(
        normalizedRecords.map((record) => [
          JSON.stringify(record),
          record,
        ])
      ).values()
    );

    // Keep negative cost records visible, but exclude them
    // from the total cost calculation in the dashboard.

    const quality = {
      totalRecords: rawData.length,
      validRecords: validRecords.length,
      invalidRecords: rawData.length - validRecords.length,
      duplicateRecords:
        normalizedRecords.length - uniqueRecords.length,
      negativeCostRecords: uniqueRecords.filter(
        (record) => record.cost_usd < 0
      ).length,
      missingLatencyRecords: uniqueRecords.filter(
        (record) => record.p95_ms === null
      ).length,
    };

    return NextResponse.json({
      data: uniqueRecords,
      quality,
    });
  } catch (error) {
    console.error("Usage API Error:", error);

    return NextResponse.json(
      { message: "Failed to load usage data" },
      { status: 500 }
    );
  }
}
