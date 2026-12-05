"""Vẽ Hình C.1 từ bảng đặc trưng SDU của khóa luận Vincent D."""

import argparse
from pathlib import Path
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from battery_soh.features import FEATURES


def draw_correlation(features_path, figure):
    data = pd.read_csv(features_path)
    corr = data[[*FEATURES, "soh_pct"]].corr(method="pearson")
    if not np.isfinite(corr.to_numpy()).all():
        raise ValueError("Cần đủ giá trị hữu hạn và các cột có biến thiên để tính tương quan.")
    figure.parent.mkdir(parents=True, exist_ok=True)
    labels = {
        'phase_code': 'Giai đoạn',
        'cycle': 'Chu kỳ',
        'voltage_mean': 'Áp TB',
        'voltage_min': 'Áp min',
        'voltage_max': 'Áp max',
        'voltage_std': 'ĐLC áp',
        'voltage_slope': 'Dốc áp',
        'current_mean': 'Dòng TB',
        'current_std': 'ĐLC dòng',
        'temperature_mean': 'Nhiệt TB',
        'temperature_max': 'Nhiệt max',
        'temperature_slope': 'Dốc nhiệt',
        'soh_pct': 'SOH',
    }
    n = len(corr)
    colors = LinearSegmentedColormap.from_list('pearson_diverging', ['#114a83', '#f6f7f8', '#9a252f'])
    fig, ax = plt.subplots(figsize=(7.5, 4.12), layout='constrained')
    values = corr.to_numpy()
    shown = np.ma.masked_array(values, mask=np.triu(np.ones_like(values, dtype=bool), 1))
    plot = ax.imshow(shown, vmin=-1, vmax=1, cmap=colors, aspect='auto', interpolation='none')
    ax.set_xticks(range(n), [labels[col] for col in corr.columns], rotation=38, ha='right', fontsize=10)
    ax.set_yticks(range(n), [labels[col] for col in corr.index], fontsize=10)
    ax.tick_params(axis='both', length=0, pad=4)
    ax.set_xticks(np.arange(-.5, n, 1), minor=True)
    ax.set_yticks(np.arange(-.5, n, 1), minor=True)
    ax.grid(which='minor', color='#ffffff', linewidth=.65)
    ax.tick_params(which='minor', bottom=False, left=False)
    for spine in ax.spines.values():
        spine.set_visible(False)
    for row in range(n):
        for col in range(row + 1):
            value = values[row, col]
            label = f'{value:.2f}'.replace('.', ',').replace('-', '−')
            if abs(value) < 0.005:
                label = '0,00'
            ax.text(col, row, label, ha='center', va='center', fontsize=8.9,
                    color='white' if abs(value) >= 0.69 else '#172235')
    ax.get_xticklabels()[-1].set_fontweight('bold')
    ax.get_yticklabels()[-1].set_fontweight('bold')
    legend = fig.colorbar(plot, ax=ax, fraction=.045, pad=.025, ticks=[-1, -0.5, 0, 0.5, 1])
    legend.ax.set_yticklabels(['−1', '−0,5', '0', '0,5', '1'])
    legend.ax.tick_params(labelsize=9)
    legend.outline.set_visible(False)
    legend.set_label('Hệ số Pearson', fontsize=10)
    fig.savefig(figure, dpi=350, facecolor='white')
    plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--features", type=Path, default=ROOT / "reports/features.csv")
    parser.add_argument("--output", type=Path, default=Path("ket_qua_hinh/Hinh-C-1-Ma-tran-tuong-quan-SDU.png"))
    args = parser.parse_args()
    draw_correlation(args.features, args.output)
    print(f"Đã vẽ ma trận Pearson của 12 đặc trưng và SOH: {args.output}")


if __name__ == "__main__":
    main()
