import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchPrecipitationHistory } from "../open-meteo.js";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

describe("fetchPrecipitationHistory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches 90 days of precipitation data and returns daily records", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        daily: {
          time: ["2026-04-08", "2026-04-07"],
          precipitation_sum: [5.2, 0.0],
          snowfall_sum: [0.0, 3.1],
        },
      }),
    });

    const result = await fetchPrecipitationHistory(39.7392, -104.9903);

    expect(mockFetch).toHaveBeenCalledOnce();
    const url = new URL(mockFetch.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe(
      "https://archive-api.open-meteo.com/v1/archive"
    );
    expect(url.searchParams.get("latitude")).toBe("39.7392");
    expect(url.searchParams.get("longitude")).toBe("-104.9903");
    expect(url.searchParams.get("daily")).toBe(
      "precipitation_sum,snowfall_sum"
    );

    expect(result).toEqual([
      { date: "2026-04-08", precipitationMm: 5.2, snowfallCm: 0.0 },
      { date: "2026-04-07", precipitationMm: 0.0, snowfallCm: 3.1 },
    ]);
  });

  it("throws on non-OK response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    await expect(
      fetchPrecipitationHistory(39.7392, -104.9903)
    ).rejects.toThrow("Open-Meteo API error: 500 Internal Server Error");
  });
});
