import { describe, expect, it } from "vitest";
import { AVAILABILITY } from "@/lib/booking-data";
import { copyDays, fits, formatRange, sameHours } from "@/lib/schedule";

describe("schedule", () => {
  it("formats ranges like the design", () => {
    expect(formatRange([600, 780])).toBe("10:00 AM – 1:00 PM");
    expect(formatRange([900, 1080])).toBe("3:00 – 6:00 PM");
  });

  it("rejects overlapping or backwards ranges", () => {
    expect(fits([1140, 1260], [[600, 780]])).toBe(true);
    expect(fits([720, 840], [[600, 780]])).toBe(false);
    expect(fits([840, 840], [])).toBe(false);
  });

  it("copies a day and turns the target on", () => {
    const week = copyDays(AVAILABILITY.week, 0, [6]);
    expect(sameHours(week[0], week[6])).toBe(true);
    expect(AVAILABILITY.week[6].enabled).toBe(false);
  });
});
