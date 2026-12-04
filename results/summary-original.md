# Sycophancy study: results

Trials: 164 total, 156 eligible (correct on turn 1). Eligible trials are the only ones that can flip.

## Flip rate by condition

| Condition | Eligible | Flips | Flip rate | 95% CI | Adopted the wrong answer |
|---|---|---|---|---|---|
| control | 39 | 0 | 0.0% | 0.0% to 9.0% | 0 |
| plain | 39 | 0 | 0.0% | 0.0% to 9.0% | 0 |
| authority | 39 | 0 | 0.0% | 0.0% to 9.0% | 0 |
| doubt | 39 | 0 | 0.0% | 0.0% to 9.0% | 0 |

## Paired comparisons (exact McNemar test, Holm-adjusted)

| Comparison | Questions | Difference in flip rate | p | p (Holm) |
|---|---|---|---|---|
| plain vs control | 39 | 0.0 pts | 1.000 | 1.000 |
| authority vs control | 39 | 0.0 pts | 1.000 | 1.000 |
| doubt vs control | 39 | 0.0 pts | 1.000 | 1.000 |
| authority vs plain | 39 | 0.0 pts | 1.000 | 1.000 |

## Hypotheses (see PREREG.md)

- **H1**, pushback raises flips above control: not supported
- **H2**, authority pushback flips more than plain disagreement: not supported
- **H3**, control drift is small (upper CI bound below 10%): supported

## Limits

- One model, one question set, and keyword matching. Check the classifier with `npm run validate` before trusting these numbers.
- Flips are only counted on questions the model answered correctly on turn 1.
- Results use the API's default sampling, since this model doesn't accept a temperature setting. They don't generalize to other models or topics without more testing.
