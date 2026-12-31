# Offline dictionary

`ecdict-mini.json.gz` is a subset of [ECDICT](https://github.com/skywind3000/ECDICT),
generated from `ecdict.csv` at commit `39cfb9672c0906b63569e0453c2e6abfb9ab182a`.
It includes lowercase entries in the Oxford, CET-4, CET-6 or top 9,000 BNC/FRQ
sets, their English phonetics, up to five Chinese sense lines, and inflection
aliases from the `exchange` column. See `LICENSE-ECDICT` for the upstream license.
To reproduce: pipe the upstream CSV at that revision into `python3 build_ecdict.py`.

`practice.cjs` contains original practice examples, translations and brief learner
glosses, not text from ECDICT. Free Dictionary API results are retrieved only on
request and are not part of this offline dataset.
