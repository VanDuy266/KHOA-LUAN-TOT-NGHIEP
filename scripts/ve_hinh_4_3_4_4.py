"""Vẽ Hình 4.3 và 4.4 từ dự đoán kiểm thử SDU của khóa luận."""

import argparse
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd


def draw_held_out_predictions(predictions, output):
    figure, axes = plt.subplots(2, 2, figsize=(12, 8), sharey=True)
    batteries = sorted(predictions.battery.unique())[:4]
    for ax, battery in zip(axes.ravel(), batteries, strict=True):
        part = predictions[predictions.battery == battery]
        for phase, group in part.groupby("phase"):
            group = group.sort_values("cycle")
            ax.plot(group.cycle, group.actual_soh, label=phase + " actual")
            ax.plot(group.cycle, group.predicted_soh, linestyle="--", label=phase + " RF")
        ax.set(title=battery, xlabel="Discharge cycle", ylabel="SOH (%)")
        ax.legend(fontsize=8)
        ax.grid(alpha=0.2)
    figure.tight_layout()
    figure.savefig(output / "Hinh-4-3-SOH-thuc-te-va-du-doan.png", dpi=180)
    plt.close(figure)


def draw_errors(predictions, output):
    figure, ax = plt.subplots(figsize=(9, 4))
    for phase, part in predictions.groupby("phase"):
        error = part.predicted_soh - part.actual_soh
        ax.scatter(part.actual_soh, error, s=3, alpha=0.25, label=phase)
    ax.axhline(0, color="black", linewidth=0.7)
    ax.set(xlabel="SOH thực tế (%)", ylabel="Sai số (điểm % SOH)")
    ax.legend()
    figure.tight_layout()
    figure.savefig(output / "Hinh-4-4-Sai-so-Random-Forest.png", dpi=180)
    plt.close(figure)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--predictions", type=Path, default=Path("reports/predictions.csv"))
    parser.add_argument("--output", type=Path, default=Path("ket_qua_hinh"))
    args = parser.parse_args()
    predictions = pd.read_csv(args.predictions)
    predictions = predictions[predictions.model == "Random Forest"].copy()
    if predictions.battery.nunique() < 4:
        raise ValueError("Cần dự đoán Random Forest của ít nhất bốn pin.")
    if predictions.duplicated(["battery", "phase", "cycle"]).any():
        raise ValueError("Trùng dự đoán theo pin, giai đoạn và chu kỳ.")
    args.output.mkdir(parents=True, exist_ok=True)
    draw_held_out_predictions(predictions, args.output)
    draw_errors(predictions, args.output)
    print(f"Đã vẽ hai hình từ {len(predictions):,} chu kỳ của {predictions.battery.nunique()} pin.")


if __name__ == "__main__":
    main()
