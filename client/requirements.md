## Packages
framer-motion | Page transitions and complex animations
recharts | Visualizing the ATS score with gauges/charts
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes safely

## Notes
The analysis endpoint expects `multipart/form-data`.
The frontend must construct a FormData object containing:
- `resume`: The PDF file
- `jobTitle`: String
- `jobDescription`: String
