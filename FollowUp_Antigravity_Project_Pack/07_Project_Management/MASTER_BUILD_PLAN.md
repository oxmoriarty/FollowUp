# Master Build Plan

| Phase | Prompt | Output | Approval gate |
|---|---|---|---|
| 1 | 01 Audit and spec review | Workspace + docs audit | User approves findings |
| 2 | 02 Architecture proposal | Final architecture/data model | User approves architecture |
| 3 | 03 Customer experience | Lean booking journey | User reviews UI/flow |
| 4 | 04 Flagsmith setup plan | Exact resource plan | User approves exact plan |
| 5 | 05 Flagsmith integration | SDK exposure/conversion wiring | User reviews live integration |
| 6 | 06 Synthetic simulator | Reproducible synthetic traffic | User approves simulator |
| 7 | 07 QA/security/demo | Verified build and submission assets | User approves release readiness |
| 8 | 08 Create/start experiment | Live Flagsmith experiment | Separate explicit approvals |

Do not combine phases or skip approval gates. Do not start the experiment early.
