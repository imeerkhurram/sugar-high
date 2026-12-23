---
"sugar-high": patch
---

Close PowerShell, shell, TOML, and YAML strings at the right quote when a backslash is literal, such as PowerShell `"C:\Temp\"` and TOML `'C:\Temp\'`, so later lines are no longer highlighted as a string.
