# Plan trips on the phone, with no backend and no AI

A Claude chat and a small Go or Rust backend were both considered for trip planning. We kept the planner in the static app: it finishes in well under a second, works offline and costs nothing, and wrong answers came from the stop data and ranking rules, which a server would not fix. Reconsider when the app needs live bus positions, a paid service whose key must stay private, or data shared between devices.
