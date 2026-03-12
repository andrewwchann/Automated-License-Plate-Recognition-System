# Checklist Gap Report (UC-10 to UC-17)

## Purpose

This report records the checklist items that were previously unchecked and
assesses whether they are necessary for this project.

## Assessment Scale

- **Required**: Needed to keep use-case behavior, acceptance criteria, or
  safety/consistency guarantees coherent.
- **Recommended**: Improves quality and reduces risk; could be deferred with
  explicit project acceptance.
- **Optional**: Nice-to-have quality refinement; can be deferred without
  meaningful impact on current scope.

---

## UC-10

### Previously Unchecked Items

CHK001, CHK002, CHK003, CHK004, CHK006, CHK007, CHK017, CHK021, CHK022,
CHK023, CHK024, CHK026, CHK027, CHK028, CHK029, CHK030

### Necessity Analysis

- **Required**: CHK001, CHK002, CHK003, CHK004, CHK006, CHK007, CHK017,
  CHK021, CHK022, CHK023, CHK024, CHK029, CHK030
  - These define platform scope, installation/permission/auth boundaries, and
    measurable failure outcomes for Android access.
- **Recommended**: CHK026, CHK027, CHK028
  - These improve operability assumptions and error-message quality; low risk
    to defer only if explicitly accepted.
- **Optional**: None.

---

## UC-11

### Previously Unchecked Items

CHK006, CHK007, CHK008, CHK009, CHK019, CHK022, CHK023, CHK024, CHK025,
CHK026, CHK027, CHK028, CHK029, CHK030

### Necessity Analysis

- **Required**: CHK006, CHK007, CHK008, CHK009, CHK019, CHK022, CHK023,
  CHK024, CHK029, CHK030
  - These control single-tap semantics, startup state clarity, and
    startup-failure handling.
- **Recommended**: CHK025, CHK026, CHK027, CHK028
  - These are NFR/dependency assumptions that improve readiness and testability.
- **Optional**: None.

---

## UC-12

### Previously Unchecked Items

CHK004, CHK005, CHK008, CHK009, CHK010, CHK013, CHK016, CHK017, CHK018,
CHK019, CHK020, CHK023, CHK024, CHK027, CHK028, CHK029, CHK030, CHK031,
CHK032

### Necessity Analysis

- **Required**: CHK004, CHK005, CHK008, CHK009, CHK010, CHK013, CHK016,
  CHK017, CHK018, CHK019, CHK020, CHK023, CHK031, CHK032
  - These define hands-free continuity behavior and scenario correctness.
- **Recommended**: CHK024, CHK027, CHK028, CHK029, CHK030
  - These quantify edge/NFR/assumption boundaries and improve reliability.
- **Optional**: None.

---

## UC-13

### Previously Unchecked Items

CHK003, CHK005, CHK007, CHK009, CHK010, CHK016, CHK017, CHK018, CHK019,
CHK021, CHK022, CHK024, CHK025, CHK029, CHK030, CHK031, CHK033, CHK034,
CHK035

### Necessity Analysis

- **Required**: CHK003, CHK005, CHK007, CHK009, CHK010, CHK016, CHK017,
  CHK018, CHK019, CHK021, CHK022, CHK024, CHK025, CHK033, CHK034, CHK035
  - These govern detection/recognition error handling and deterministic output
    behavior in live scanning.
- **Recommended**: CHK029, CHK030, CHK031
  - These add NFR and dependency precision that improves robustness.
- **Optional**: None.

---

## UC-14

### Previously Unchecked Items

CHK003, CHK004, CHK005, CHK006, CHK007, CHK009, CHK010, CHK015, CHK017,
CHK019, CHK022, CHK029, CHK030, CHK031, CHK032, CHK033, CHK034

### Necessity Analysis

- **Required**: CHK003, CHK004, CHK005, CHK006, CHK007, CHK009, CHK010,
  CHK015, CHK017, CHK019, CHK022, CHK033, CHK034
  - These define stability logic, consensus conditions, and non-final output
    handling under motion.
- **Recommended**: CHK029, CHK030, CHK031, CHK032
  - These strengthen non-functional and dependency definitions.
- **Optional**: None.

---

## UC-15

### Previously Unchecked Items

CHK003, CHK005, CHK007, CHK009, CHK017, CHK022, CHK024, CHK025, CHK026,
CHK029, CHK030, CHK031, CHK032, CHK033, CHK034

### Necessity Analysis

- **Required**: CHK003, CHK005, CHK007, CHK009, CHK017, CHK022, CHK024,
  CHK025, CHK026, CHK033, CHK034
  - These preserve correct ambiguity resolution order and deterministic
    tie-break handling.
- **Recommended**: CHK029, CHK030, CHK031, CHK032
  - These tighten NFRs and dependency assumptions.
- **Optional**: None.

---

## UC-16

### Previously Unchecked Items

CHK005, CHK008, CHK010, CHK024, CHK025, CHK026, CHK027, CHK029, CHK030,
CHK031, CHK032, CHK033, CHK034

### Necessity Analysis

- **Required**: CHK005, CHK008, CHK010, CHK024, CHK025, CHK026, CHK033, CHK034
  - These are core for offline decision continuity and safe queue/sync behavior.
- **Recommended**: CHK027, CHK029, CHK030, CHK031, CHK032
  - These are important for resilience and scalability but can be staged.
- **Optional**: None.

---

## UC-17

### Previously Unchecked Items

CHK005, CHK006, CHK010, CHK024, CHK025, CHK026, CHK027, CHK029, CHK030,
CHK031, CHK032, CHK033, CHK034

### Necessity Analysis

- **Required**: CHK005, CHK006, CHK010, CHK024, CHK025, CHK026, CHK033, CHK034
  - These ensure sync correctness, last-good-data guarantees, and non-corrupt
    activation behavior.
- **Recommended**: CHK027, CHK029, CHK030, CHK031, CHK032
  - These improve operational readiness, notification clarity, and retry policy
    definition.
- **Optional**: None.

---

## Conclusion

Across UC-10 to UC-17, most previously unchecked items were **Required** for
correctness and acceptance alignment. Remaining items were primarily
**Recommended** quality hardening around operational NFRs, dependency precision,
and resilience policies.
