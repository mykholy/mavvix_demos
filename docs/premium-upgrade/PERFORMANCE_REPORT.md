# Performance report

The baseline browser run loaded the 30 production homepages in both locales at 390 and 1440 pixels. It measured route status, first-fold image decode and viewport width. It did not collect Lighthouse scores or Core Web Vitals. See TEST_RESULTS.md for the local artifacts.

The build showed a metadata origin warning. App-wide CSS requests multiple Google Font families. The original eight homepages still reference Unsplash at runtime. Future performance work should remove those network dependencies where licensed local assets are available and verify responsive image widths and priority loading on the actual hero assets.

Performance acceptance remains open. Test a documented mobile profile and record median LCP, CLS and Lighthouse scores per representative composition. INP requires field evidence or a clearly identified lab proxy.
