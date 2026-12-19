import { describe, it, expect } from "vitest";
import { forecastWeight, linearRegression, slopeStdError } from "@/lib/weightForecast";

const series = (start, kgPerDay, days, from = "2026-10-01") => {
  const base = new Date(`${from}T12:00:00`);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(base); d.setDate(base.getDate() + i);
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { date, weight_kg: Math.round((start + kgPerDay * i) * 10) / 10 };
  });
};

describe("linearRegression", () => {
  it("fits a perfect line", () => {
    const fit = linearRegression([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
    expect(fit.slope).toBeCloseTo(2);
    expect(fit.intercept).toBeCloseTo(1);
    expect(fit.r2).toBeCloseTo(1);
  });
  it("returns null for fewer than two points", () => {
    expect(linearRegression([{ x: 0, y: 1 }])).toBeNull();
  });
});

describe("forecastWeight", () => {
  it("projects an ETA when moving toward the goal", () => {
    const f = forecastWeight(series(70, -0.05, 30), 66);
    expect(f.status).toBe("on_track");
    expect(f.kgPerWeek).toBeCloseTo(-0.35, 1);
    expect(f.daysLeft).toBeGreaterThan(40);
    expect(f.daysLeft).toBeLessThan(70);
    expect(f.etaDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("reports wrong direction instead of inventing a date", () => {
    expect(forecastWeight(series(70, 0.05, 20), 66).status).toBe("wrong_direction");
  });
  it("reports a flat trend", () => {
    expect(forecastWeight(series(70, 0, 20), 66).status).toBe("flat");
  });
  it("detects a reached goal", () => {
    expect(forecastWeight([{ date: "2026-10-01", weight_kg: 66 }], 66).status).toBe("reached");
  });
  describe("estimated range", () => {
    const noisy = (kgPerDay, noise, days = 40) => series(70, kgPerDay, days)
      .map((e, i) => ({ ...e, weight_kg: e.weight_kg + noise * Math.sin(i * 2.4) }));

    it("surrounds the central estimate", () => {
      const f = forecastWeight(noisy(-0.05, 0.4), 66);
      expect(f.etaEarliest < f.etaDate).toBe(true);
      expect(f.etaLatest > f.etaDate).toBe(true);
    });
    it("widens as weigh-ins get noisier", () => {
      const width = (f) => new Date(f.etaLatest) - new Date(f.etaEarliest);
      expect(width(forecastWeight(noisy(-0.05, 0.8), 66))).toBeGreaterThan(width(forecastWeight(noisy(-0.05, 0.2), 66)));
    });
    it("is wider when errors are correlated between days", () => {
      const line = Array.from({ length: 24 }, (_, i) => ({ x: i, y: -0.05 * i }));
      const add = (f) => line.map((p, i) => ({ x: p.x, y: p.y + f(i) }));
      const slow = add(i => 0.4 * Math.sin(i / 2)), fast = add(i => 0.4 * Math.sin(i * 2.4));
      expect(slopeStdError(slow, linearRegression(slow))).toBeGreaterThan(slopeStdError(fast, linearRegression(fast)));
    });
    it("leaves the end open when the trend could be flat", () => {
      const f = forecastWeight(noisy(-0.012, 1.2, 20), 66);
      expect(f.status).toBe("on_track");
      expect(f.etaEarliest).toMatch(/^\d{4}-/);
      expect(f.etaLatest).toBeNull();
    });
    it("gives no range with fewer than four weigh-ins", () => {
      const f = forecastWeight(series(70, -0.1, 3), 66);
      expect(f.etaDate).toBeTruthy();
      expect(f.etaEarliest).toBeNull();
    });
  });
  it("ignores invalid rows and handles empty input", () => {
    expect(forecastWeight([], 60)).toBeNull();
    expect(forecastWeight([{ date: "2026-10-01", weight_kg: "x" }], 60)).toBeNull();
  });
});
