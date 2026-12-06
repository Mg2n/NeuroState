"""Dark-theme figures for the presentation, drawn from the saved results (same numbers as the paper's figures).

Writes presentation/img/: map_A..D.png (group microstate maps), roc_dark.png, curve_dark.png, features_dark.png.
Run from experiments/:  .venv/bin/python ../presentation/make_dark_figures.py
"""
import json
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import mne
import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score, roc_curve

sys.path.insert(0, os.path.abspath("."))
from validate_microstates import info_for  # noqa: E402

R = "../results"
OUT = "../presentation/img"
os.makedirs(OUT, exist_ok=True)
CREAM, MUTED, LINE, AMBER, BLUE, CORAL, GREEN, VIOLET = "#ECE6DA", "#A9B3BC", "#2E3A46", "#F0B45A", "#6FA8DC", "#E0806A", "#7CC08B", "#B48CD9"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 13, "text.color": CREAM, "axes.labelcolor": MUTED, "xtick.color": MUTED,
                     "ytick.color": MUTED, "axes.edgecolor": LINE, "axes.facecolor": "none", "figure.facecolor": "none",
                     "savefig.transparent": True, "legend.frameon": False})


def save(fig, name):
    fig.savefig(os.path.join(OUT, name + ".png"), dpi=220, metadata={"Software": None})
    plt.close(fig)


def maps():
    g = json.load(open(os.path.join(R, "microstates", "group_maps.json")))
    m, info = np.array(g["group_maps"]), info_for(g["ch_names"])
    for i, lab in g["labels_provisional"].items():
        v = m[int(i)] / np.abs(m[int(i)]).max()
        fig, ax = plt.subplots(figsize=(2.2, 2.2))
        im, _ = mne.viz.plot_topomap(v, info, axes=ax, show=False, cmap="RdBu_r", vlim=(-1, 1), contours=0, sensors=False)
        for line in ax.lines:  # head outline in the deck's muted colour
            line.set_color(MUTED)
        save(fig, f"map_{lab}")
    return g["gev"]


def roc():
    oof = pd.read_csv(os.path.join(R, "confirmation", "oof_predictions.csv"))
    res = json.load(open(os.path.join(R, "confirmation", "results.json")))
    grid = np.linspace(0, 1, 1001)
    fig, ax = plt.subplots(figsize=(5.2, 5.0), layout="constrained")
    ax.plot([0, 1], [0, 1], color=LINE, lw=1)
    for m, name, c, ls in (("fusion_eegnet_ens5_logreg", "Late fusion", AMBER, "-"), ("baseline_logreg", "Logistic regression", MUTED, (0, (1, 1.5))),
                           ("eegnet_ens5", "EEGNet", BLUE, (0, (4, 1.5))), ("hybrid_ens5", "Hybrid (ours)", CORAL, "-")):
        g = oof[oof.model == m]
        tprs, aucs = [], []
        for _, x in g.groupby("repeat"):
            fpr, tpr, _ = roc_curve(x.label, x.prob)
            tprs.append(np.interp(grid, fpr, tpr))
            aucs.append(roc_auc_score(x.label, x.prob))
        p = res["models"][m]["pooled_auc"]
        assert abs(np.mean(aucs) - p["point"]) < 1e-9, m
        ax.plot(grid, np.mean(tprs, 0), color=c, ls=ls, lw=2.2, label=f"{name}  {p['point']:.3f}")
    ax.set(xlabel="1 − specificity", ylabel="Sensitivity (AD found)", xlim=(0, 1), ylim=(0, 1.01))
    ax.set_aspect("equal")
    ax.spines[["top", "right"]].set_visible(False)
    ax.legend(loc="lower right", title="Pooled AUC", title_fontsize=12, fontsize=12, labelcolor=CREAM)
    save(fig, "roc_dark")


def curve():
    c = json.load(open(os.path.join(R, "followup_seqcnn", "results.json")))["curve"]
    sizes = [20, 35, 52]
    get = lambda key: np.array([c[f"balanced_accuracy_{n}"][key] for n in sizes])
    fig, ax = plt.subplots(figsize=(6.4, 4.2), layout="constrained")
    for key, name, col, ls, mk, dx in (("seqcnn", "Microstate sequence CNN", AMBER, "-", "o", -0.5), ("logreg", "Logistic regression (24 features)", MUTED, "--", "s", 0.5)):
        y, sd = get(key), get(key + "_sd")
        ax.fill_between(sizes, y - sd, y + sd, color=col, alpha=0.12, lw=0)
        ax.plot(sizes, y, color=col, ls=ls, lw=2.4, marker=mk, ms=7, label=name)
    ax.plot([52], [0.816], marker="D", ms=8, color=BLUE, ls="", label="EEGNet ensemble (full training only)")
    ax.set(xlabel="Training subjects", ylabel="Balanced accuracy (mean ± SD, 15 folds)", xticks=sizes, xticklabels=["20", "35", "52 (full)"], ylim=(0.6, 1.0), xlim=(16, 56))
    ax.axhline(0.5, color=LINE, lw=1)
    ax.spines[["top", "right"]].set_visible(False)
    ax.grid(axis="y", color=LINE, lw=0.6)
    ax.legend(loc="lower right", fontsize=11, labelcolor=CREAM)
    save(fig, "curve_dark")


def features():
    f = pd.read_csv(os.path.join(R, "microstates", "group_features_AD_HC.csv"))
    rng = np.random.default_rng(0)
    fig, axes = plt.subplots(1, 3, figsize=(12.0, 3.4), layout="constrained")
    for ax, (feat, label) in zip(axes, (("coverage", "Coverage (%)"), ("duration", "Mean duration (ms)"), ("occurrence", "Occurrence (per s)"))):
        for k, s in enumerate("ABCD"):
            for g, off, col, mk in (("A", -0.19, VIOLET, "o"), ("C", 0.19, GREEN, "^")):
                v = f[f.Group == g][f"{feat}_{s}"].values
                ax.scatter(k + off + rng.uniform(-0.09, 0.09, len(v)), v, s=14, color=col, alpha=0.55, marker=mk, lw=0)
                ax.plot([k + off - 0.16, k + off + 0.16], [v.mean()] * 2, color=CREAM, lw=2.2, solid_capstyle="round")
        ax.set_xticks(range(4), list("ABCD"))
        ax.set(ylabel=label, xlim=(-0.55, 3.55))
        ax.spines[["top", "right"]].set_visible(False)
        ax.grid(axis="y", color=LINE, lw=0.6)
    h = [plt.Line2D([], [], color=VIOLET, marker="o", ls="", ms=7, label=f"AD (n = {(f.Group == 'A').sum()})"),
         plt.Line2D([], [], color=GREEN, marker="^", ls="", ms=7, label=f"HC (n = {(f.Group == 'C').sum()})"),
         plt.Line2D([], [], color=CREAM, lw=2.2, label="Group mean")]
    fig.legend(handles=h, loc="outside upper center", ncol=3, fontsize=12, labelcolor=CREAM)
    save(fig, "features_dark")


if __name__ == "__main__":
    print("GEV", maps())
    roc()
    curve()
    features()
    print("wrote", sorted(os.listdir(OUT)))
