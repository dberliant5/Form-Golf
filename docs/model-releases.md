# Reviewing equipment releases

Run `node tools/review-releases.mjs > current.json` on demand from the repository root. On later reviews run `node tools/review-releases.mjs previous.json > current.json`. Keep the last snapshot outside the deployed site. The initial run lists all links. Later reports flag new URLs and changed link labels. Inspect errors even when other sources succeed. A failed listing keeps its last known links.

The starter list covers one manufacturer page for each fitting. Add more official category URLs to sources and adapt the product path filter as needed. Dynamic pages, unlinked products and changes that reuse the same URL and title require manual review. Check original manufacturer announcements and independent test reports too. The scanner never changes rankings or writes to GitHub.

## Publishing a reviewed update

1. Verify exact generation, availability, hand, variants and comparable evidence. Keep the source URL and a distinct name when a model repeats. Update the review date in assets/release-catalog.mjs.
2. Append a row matching the category in additions. Fairway, gloves, putters, bags, shoes and wedge soles use their native fitting rules. Verify brand scope and hand support before adding a brand or a limited configuration. A new wedge family needs its own source. New Driver and Iron references are selectable without estimated performance. Promote to scored data only through the driver product/evidence checks or iron matrix with metric sources. 
3. Keep ball cohorts separate by test edition and protocol. The spin adapter accepts only comparable pitch spin in rpm within a cohort. Use a new cohort for another pitch test. A full-game study needs its own measured columns and calibration. Never backfill from an older edition.
4. Run the existing research and journey checks with the updated fixture expectations. Verify filters, both hands, current model, saved results, scorecards, exclusions and mobile layout on the preview before publishing. The scanner intentionally has no schedule or release permissions.
