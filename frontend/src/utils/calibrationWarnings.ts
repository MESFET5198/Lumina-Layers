// Plain-language rendering of material calibration warnings.
// Codes that only matter for diagnostics are hidden; known codes map to
// translation keys; anything unrecognised is shown verbatim.

type Translate = (key: string) => string;

const HIDDEN_WARNING_PATTERNS = [
  /^[RGB]:\s*(E_bracket_edge|fewer_than_3_informative_steps|rmse_over_0\.02|not_converged|rgb_hump|fluorescent)$/,
  /^k poorly constrained:/,
  /^black_carries_emission:/,
  /^black_pass_missing$/,
];

const EXACT_WARNING_KEYS: Record<string, string> = {
  "check patch order / re-measure": "calibration_warning_patch_order",
  "1 mm is not enough to reach the filament's own colour; E is extrapolated": "calibration_warning_e_extrapolated",
  "white card barely changes with thickness (white-on-white); E and k come from the black card": "calibration_warning_white_on_white",
};

const CHANNEL_WARNING_KEYS: Record<string, string> = {
  channel_dark: "calibration_warning_saturated",
  out_of_gamut: "calibration_warning_saturated",
  k_from_bands: "calibration_warning_saturated",
  rmse_over_0_05: "calibration_warning_channel_rmse",
  "rmse_over_0.05": "calibration_warning_channel_rmse",
  E_hard_limit: "calibration_warning_channel_e_limit",
  fewer_than_2_finite_points: "calibration_warning_channel_few_points",
  channel_bright: "calibration_warning_channel_bright",
};

export function formatCalibrationWarning(raw: string, t: Translate): string | null {
  const warning = raw.trim();
  if (!warning) return null;
  if (HIDDEN_WARNING_PATTERNS.some((pattern) => pattern.test(warning))) return null;

  const exactKey = EXACT_WARNING_KEYS[warning];
  if (exactKey) return t(exactKey);

  const opaque = warning.match(/^k is a lower bound: the material is opaque from the first (.+) layer$/);
  if (opaque) return t("calibration_warning_opaque_first_layer").replace("{layer}", opaque[1]);

  const fluorescent = warning.match(/^fluorescent: .*?:\s*([RGB]+)$/);
  if (fluorescent) return t("calibration_warning_fluorescent").replace("{channels}", fluorescent[1]);

  const channel = warning.match(/^([RGB]):\s*(.+)$/);
  const channelKey = channel && CHANNEL_WARNING_KEYS[channel[2]];
  if (channel && channelKey) return t(channelKey).replace("{channel}", channel[1]);

  return warning;
}

export function formatCalibrationWarnings(warnings: readonly string[] | undefined, t: Translate): string[] {
  return Array.from(new Set((warnings ?? [])
    .map((warning) => formatCalibrationWarning(warning, t))
    .filter((warning): warning is string => Boolean(warning))));
}
