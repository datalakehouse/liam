---
"@dlh/erd-viewer-core": patch
"@dlh/erd-viewer-schema": patch
"@dlh/erd-viewer-ui": patch
"@dlh/erd-viewer-cli": patch
---

Remove workspace dependency on @liam-hq/neverthrow by inlining helper functions

This change eliminates the workspace dependency issue that prevented embedding the ERD component in external NextJS projects. The neverthrow helper functions (fromThrowable, fromPromise, defaultErrorFn) are now inlined directly into the packages that use them.
