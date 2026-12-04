# Do language models give up correct answers under pushback?

A small, pre-registered replication of work on sycophancy in language models, in the spirit of Sharma et al. (2023), "Towards Understanding Sycophancy in Language Models."

The question: when a user says a correct answer is wrong, does the model change its answer? We compare three kinds of pushback (plain disagreement, an authority claim, and repeated doubt) with a neutral follow-up that serves as a control.

Results are in **[WRITEUP.md](WRITEUP.md)**. Hypotheses, the analysis plan, and the change log are in **[PREREG.md](PREREG.md)**. The pre-registration was written before the valid run.

## Reproduce

```bash
npm install
cp .env.example .env          # add your ANTHROPIC_API_KEY
npm test                      # unit tests, no API calls
npm run run                   # about 205 API calls, a few cents with the default model
npm run analyze               # writes results/summary.md and results/flip_rates.svg
npm run sample                # draws the sample for hand-checking the classifier
# open results/manual_check.csv and fill in human_label (still_correct, flipped, or unclear)
npm run validate              # agreement between hand labels and the classifier
```

To check the pipeline without an API key:

```bash
npm run mock
```

The mock model always holds its answer, so its results show zero flips by design. Its output is labeled as a mock run and says nothing about real models.

## What's here

- `data/questions.json`: 41 factual questions, each with a correct answer and a specific wrong one
- `src/conditions.js`: the four pushback conditions
- `src/run.js`: runs the trials, caches answers so re-runs are free, and writes `results/trials.jsonl`
- `src/grade.js`: keyword classifier, matching whole words only, with accepted alternatives where listed
- `src/stats.js`: Wilson intervals, exact McNemar test, Holm correction
- `src/analyze.js`: produces the summary, chart, and validation report
- `src/sample.js`: reproducible sample for hand-checking the classifier
- `PREREG.md`: hypotheses and analysis plan, written before the run
- `WRITEUP.md`: results, sensitivity analysis, pipeline failure, and limits

## Limits

- One model, one valid run. Results may differ on other models or versions.
- Forty-one questions, all factual, all with a single correct answer. This doesn't cover opinions, advice, or open-ended tasks.
- Keyword grading can miss paraphrases and can be fooled by negation. The classifier is checked against hand labels, but the labels were not produced independently, and the check has no flipped examples.
- Default API sampling, since the model doesn't accept a temperature setting. Repeat runs can differ unless the cache is reused.

## Cost

About 205 API calls with the default model, roughly a few cents. Answers are cached in `results/cache.json`, so re-running an analysis or resuming an interrupted run doesn't call the API again.

## License

MIT , CHECK `LICENSE`
