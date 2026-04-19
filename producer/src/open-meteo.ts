export interface DailyPrecipitation {
  date: string;
  precipitationMm: number;
  snowfallCm: number;
}

export async function fetchPrecipitationHistory(
  latitude: number,
  longitude: number,
  days: number = 90
): Promise<DailyPrecipitation[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    start_date: formatDate(startDate),
    end_date: formatDate(endDate),
    daily: "precipitation_sum,snowfall_sum",
    timezone: "auto",
  });

  const url = `https://archive-api.open-meteo.com/v1/archive?${params}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Open-Meteo API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  const { time, precipitation_sum, snowfall_sum } = data.daily;

  return time.map((date: string, i: number) => ({
    date,
    precipitationMm: precipitation_sum[i] ?? 0,
    snowfallCm: snowfall_sum[i] ?? 0,
  }));
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}
