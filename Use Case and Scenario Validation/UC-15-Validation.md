# Validation and Critique of Use Case 15 and Associated Scenarios  
**User Story (US15):**  
_As an operator, I want ambiguous characters (e.g., O vs 0, S vs 5) to be handled using confidence scores and jurisdiction rules, so that recognition accuracy improves._

---

# 1. Validation of Each Scenario

## Scenario 1 — Ambiguity Resolved by Jurisdiction Rule + Confidence (Main Success)

**Is it an instantiated flow from the use case?**  
Yes. It instantiates the **Main Success Scenario**: identify ambiguity → load jurisdiction constraints → generate candidates → filter invalid → select by confidence → output corrected string.

**Is it plausible and aligned with the user story?**  
Yes. This directly captures the US15 intent: accuracy improvement using confidence and jurisdiction rules.

**Conclusion:** Valid and correct.

---

## Scenario 2 — Jurisdiction Rules Missing, Confidence-Only Fallback (Extension 3a)

**Is it an instantiated flow from the use case?**  
Yes. It corresponds to **Extension 3a (Jurisdiction Rules Not Available On-Device)**.

**Is it plausible and aligned with the user story?**  
Mostly. The fallback is plausible as a resilience behavior, but it slightly weakens the core promise of “use jurisdiction rules” if the rules are unavailable. It is still a valid flow to document because it defines system behavior under missing data.

**Conclusion:** Valid flow; may require clarification that this is a degraded mode.

---

## Scenario 3 — Multiple Valid Candidates, Highest Confidence Selected (Extension 5a)

**Is it an instantiated flow from the use case?**  
Yes. It corresponds to **Extension 5a (Multiple Candidates Remain After Constraint Filtering)**.

**Is it plausible and aligned with the user story?**  
Yes. If rules do not disambiguate, confidence-based selection is exactly the intended next mechanism.

**Conclusion:** Valid and correct.

---

## Scenario 4 — No Candidate Fits Constraints, Mark as Uncertain (Extension 5b)

**Is it an instantiated flow from the use case?**  
Yes. It corresponds to **Extension 5b (No Candidates Satisfy Jurisdiction Constraints)**.

**Is it plausible and aligned with the user story?**  
Yes. It is better to mark an uncertain read than force a likely incorrect correction.

**Conclusion:** Valid and correct.

---

## Scenario 5 — Confidence Too Close, Deterministic Tie-Break Applied (Extension 6a)

**Is it an instantiated flow from the use case?**  
Yes. It corresponds to **Extension 6a (Confidence Scores Too Close to Differentiate)**.

**Is it plausible and aligned with the user story?**  
Yes. Ties are plausible. A deterministic rule prevents inconsistent outputs and improves reliability.

**Conclusion:** Valid and correct.

---

# 2. Coverage Analysis

## Do the scenarios cover all flows listed in the use case?

The documented flows are:

- Main Success Scenario  
- Extension 3a (Jurisdiction rules missing)  
- Extension 5a (Multiple valid candidates)  
- Extension 5b (No valid candidates)  
- Extension 6a (Confidence tie / near-tie)  

All are covered:

| Use Case Flow | Scenario Coverage |
|--------------|------------------|
| Main Success Scenario | Scenario 1 |
| Extension 3a | Scenario 2 |
| Extension 5a | Scenario 3 |
| Extension 5b | Scenario 4 |
| Extension 6a | Scenario 5 |

**Conclusion:**  
Yes, the scenario set covers all documented flows in UC-15.

---

# 3. Completeness of the Use Case

## Does the set of scenarios fully accomplish the use case as intended?

Mostly yes, but there are a small number of specification gaps that affect testability and correctness.

---

## Gap 1 — “Jurisdiction” Selection and Rule Applicability

UC-15 assumes jurisdiction constraints are “applicable,” but does not define how the system determines which jurisdiction rules to use in real time (e.g., based on configured enforcement area).

This is within scope because US15 explicitly depends on jurisdiction rules.

### Additional Prompt (Within Scope)

> Clarify in UC-15 how the system determines the applicable jurisdiction rules for a given scan (e.g., operator-selected jurisdiction, configured enforcement zone).

**Resulting response (example clarification)**  
- Applicable jurisdiction rules are selected based on the operator’s configured enforcement jurisdiction for the session.

---

## Gap 2 — Operator-Facing Behavior for “Uncertain/Unresolved”

Scenario 4 uses an “uncertain/unresolved” state, but UC-15 does not define what the operator sees (e.g., a warning label vs no output vs a lower-confidence display). This affects usability and acceptance tests.

This is within scope because it concerns how ambiguity handling results are presented.

### Additional Prompt (Within Scope)

> Clarify in UC-15 what the operator sees when ambiguity cannot be resolved (e.g., no plate string shown, or plate shown with uncertainty indicator).

**Resulting response (example clarification)**  
- When unresolved, the system does not present a final plate string and continues scanning; the event is logged as uncertain.

---

## Gap 3 — Normalization Rules vs Ambiguity Rules

UC-15 references format/constraints and correction. It does not separate:
- benign normalization (case, whitespace, hyphen removal) from
- ambiguity correction (character substitution)

This is not required, but it would reduce ambiguity about what the correction engine is allowed to change.

### Additional Prompt (Within Scope)

> Refine UC-15 to distinguish normalization steps (case/spacing) from ambiguity substitution steps (O↔0, S↔5), and constrain substitutions to explicitly defined ambiguous pairs.

**Resulting response (example clarification)**  
- Only characters in a defined ambiguity set may be substituted; other characters are preserved except for formatting normalization.

---

# 4. Were Any Scenarios Outside the Use Case?

No.

All scenarios correspond directly to documented UC-15 flows:

- Main success resolution
- Missing jurisdiction rules fallback
- Multiple candidate selection
- No valid candidate → unresolved
- Tie-break behavior

No scenario introduces unrelated behaviors such as:
- manual correction workflows
- cloud-only lookups
- enforcement decision logic beyond producing corrected plate strings

**Conclusion:**  
No undocumented/out-of-scope scenarios exist. Scenario 2’s fallback is slightly broader than the core user story, but it is a valid resilience behavior to document.

---

# Final Assessment

| Question | Result |
|----------|--------|
| Is each scenario an instantiated flow? | Yes |
| Are scenarios plausible and aligned? | Yes (fallback is a degraded-mode behavior) |
| Are all documented flows covered? | Yes |
| Is the use case fully complete? | Mostly; jurisdiction selection and unresolved-read presentation need clarification |
| Any undocumented/out-of-scope scenarios? | No |

---

# Conclusion

UC-15 is structurally correct and fully covered by scenarios.  
It satisfies the core intent of US15: use confidence and jurisdiction rules to improve accuracy.  

To strengthen acceptance readiness while staying in scope, the use case should clarify (1) how applicable jurisdiction rules are chosen and (2) operator-visible handling of unresolved reads.