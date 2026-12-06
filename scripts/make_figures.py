"""Figures for the web poster, in its three-colour palette (forest / stone / copper).

    python3 scripts/make_figures.py            # from outputs/poster/web

Reads model outputs under model/outputs; writes WebP files into public/assets.
"""
import glob
from pathlib import Path

import matplotlib as mpl
import numpy as np
import pandas as pd

mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from PIL import Image

WEB = Path(__file__).resolve().parents[1]
REPO = WEB.parents[2]
CAGG = REPO / "model/outputs/county_aggregation"
RUNS = REPO / "model/outputs/runs"
OUT = WEB / "public/assets"
PRIMARY, STONE_INK, COPPER, INK, MUTED, LINE = "#1E4636", "#8E836C", "#A4552A", "#15201A", "#5F6A64", "#E4E0D6"
for f in (WEB.parent / "fonts").glob("Inter-*.ttf"):
    font_manager.fontManager.addfont(str(f))
mpl.rcParams.update({"font.family": "Inter", "savefig.transparent": True, "axes.edgecolor": "#B8B2A4",
                     "axes.spines.top": False, "axes.spines.right": False,
                     "xtick.color": MUTED, "ytick.color": MUTED, "axes.labelcolor": MUTED})
DPI = 200


def county_2024():
    def load(pattern):
        rows = []
        for f in glob.glob(str(CAGG / pattern)):
            x = pd.read_csv(f).dropna(subset=["mean", "nass"])
            rows.append(x[x["n_pixels"] >= 100])
        return pd.concat(rows)

    groups = [("South Dakota", load("spatial_holdout_sd_soil_weather/soybeans_SD_2024_pred_county_agg.csv"), STONE_INK, 26, "o"),
              ("5 trained states", load("Cornbelt5_spatial_soil_weather_v3_2024/*_2024_pred_county_agg.csv"), PRIMARY, 26, "o"),
              ("Ohio", load("spatial_holdout_oh_exo_v3/soybeans_OH_2024_pred_county_agg.csv"), COPPER, 34, "s")]
    fig = plt.figure(figsize=(4.2, 4.1), dpi=DPI)
    ax = fig.add_axes([0.21, 0.19, 0.75, 0.76])
    ax.plot([20, 80], [20, 80], color=INK, lw=1.1, ls=(0, (4, 3)), zorder=1)
    for name, d, c, s, mk in groups:
        ax.scatter(d["nass"], d["mean"], s=s, c=c, marker=mk, edgecolor="white", linewidth=0.5, alpha=0.9, zorder=3)
        r2 = np.corrcoef(d["mean"], d["nass"])[0, 1] ** 2
        print(f"{name:18s} r2 {r2:.2f}  MAE {np.abs(d['mean'] - d['nass']).mean():.1f}  n {len(d)}")
    ax.set_xlim(20, 80); ax.set_ylim(20, 80)
    ax.set_xticks([20, 40, 60, 80]); ax.set_yticks([20, 40, 60, 80])
    ax.tick_params(labelsize=12.5, length=3)
    ax.set_xlabel("NASS county yield (bu/ac)", fontsize=13, labelpad=5)
    ax.set_ylabel("Predicted county yield (bu/ac)", fontsize=13, labelpad=5)
    ax.grid(color=LINE, lw=0.8); ax.set_axisbelow(True)
    p = OUT / "county-2024.png"
    fig.savefig(p); plt.close(fig)
    Image.open(p).save(OUT / "county-2024.webp", "WEBP", quality=90, method=6); p.unlink()


def pixel_scatter(year):
    """Pixel scatter sized to read on a phone: few ticks, large labels."""
    from matplotlib.colors import LinearSegmentedColormap
    z = np.load(RUNS / f"Cornbelt5_spatial_soil_weather/v3/test{year}/eval/farm-009-0.0000/eval_pixels.npz")
    i = np.random.default_rng(0).choice(z["pred"].size, 4_000_000, replace=False)
    pr, t = z["pred"][i], z["target"][i]
    cm = LinearSegmentedColormap.from_list("p", ["#EEF1EF", "#B9CBC2", "#5E8373", PRIMARY])
    fig = plt.figure(figsize=(2.5, 2.5), dpi=DPI)
    ax = fig.add_axes([0.25, 0.24, 0.72, 0.72])
    lo, hi = 25, 85
    ax.hexbin(t, pr, gridsize=60, extent=(lo, hi, lo, hi), bins="log", cmap=cm, mincnt=5, linewidths=0)
    ax.plot([lo, hi], [lo, hi], color=INK, lw=1.0, ls=(0, (4, 3)))
    ax.set_xlim(lo, hi); ax.set_ylim(lo, hi)
    ax.set_xticks([30, 50, 70]); ax.set_yticks([30, 50, 70])
    ax.tick_params(labelsize=10.5, length=0)
    ax.set_xlabel("Label yield", fontsize=11, labelpad=3)
    ax.set_ylabel("Predicted", fontsize=11, labelpad=3)
    for sp in ax.spines.values():
        sp.set_visible(False)
    ax.grid(color=LINE, lw=0.7); ax.set_axisbelow(True)
    p = OUT / f"scatter-{year}-m.png"
    fig.savefig(p); plt.close(fig)
    Image.open(p).save(OUT / f"scatter-{year}-m.webp", "WEBP", quality=90, method=6); p.unlink()


def conus_crop():
    """Phone version of the study-area map: cropped to the trained and test states so labels stay apart."""
    im = Image.open(OUT / "conus.webp")
    w, h = im.size
    im.crop((int(w * 0.33), int(h * 0.02), w, int(h * 0.72))).save(OUT / "conus-m.webp", "WEBP", quality=90, method=6)


if __name__ == "__main__":
    county_2024()
    pixel_scatter(2024)
    pixel_scatter(2025)
    conus_crop()
