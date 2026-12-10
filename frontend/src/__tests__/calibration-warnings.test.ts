import { describe, expect, it } from "vitest";
import { translations } from "../i18n/translations";
import { formatCalibrationWarnings } from "../utils/calibrationWarnings";

const translate = (lang: "zh" | "en") => (key: string) => translations[key]?.[lang] ?? key;

describe("calibration warnings", () => {
  it("hides diagnostic codes, deduplicates and fills placeholders in both languages", () => {
    const raw = [
      "R: not_converged",
      "black_pass_missing",
      "G: out_of_gamut",
      "B: channel_dark",
      "R: rmse_over_0.05",
      "k is a lower bound: the material is opaque from the first 0.08 mm layer",
    ];
    expect(formatCalibrationWarnings(raw, translate("en"))).toEqual([
      translations.calibration_warning_saturated.en,
      "R channel fit error is high. Re-measure outlier patches or check the strip's print quality.",
      "Very high hiding power: nearly opaque from the first layer (0.08 mm).",
    ]);
    expect(formatCalibrationWarnings(raw, translate("zh"))[1]).toBe("R 通道拟合偏差偏大，建议复测异常色块或检查梯度条打印质量");
  });

  it("keeps unrecognised warnings, such as photo calibration notes, verbatim", () => {
    const note = "Stage A 拟合误差较高，请检查图像方向和角点选择。";
    expect(formatCalibrationWarnings([note, " ", note], translate("en"))).toEqual([note]);
  });
});
