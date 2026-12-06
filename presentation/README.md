# Presentation

`NeuroState_Presentation.pptx`: 18 slides for a 10-15 minute talk on the paper in `submission/`, following the course outline (objectives, methodology, results, conclusions, contributions). Every slide has speaker notes that split the talk between the five team members (about 3 minutes each).

All numbers come from the paper and `results/`. Slide 15 states that testing on new data is still in progress.

- `make_dark_figures.py` draws the dark-theme figures in `img/` from `results/` (group maps, ROC, learning curve, microstate features). Run from `experiments/`.
- `build_presentation.js` builds the deck with pptxgenjs from those figures.
- `img/schematic_eeg.png` is a schematic drawing, not recorded data.
