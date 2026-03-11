# Edge ALPR Parking Enforcement System — User Stories (Document-Faithful, Refined)

## Actors
- **Parking Enforcement Operator**
- **Admin (Registry Manager)**
- **External Ticketing / Review Authority**

---

## A. Registration Frontend & Configuration (Admin)

**US1:** As an **admin**, I want to log in to a secure web-based interface, so that only authorized users can access and manage registry data.

**US2:** As an **admin**, I want to upload and update an Excel/CSV list of authorized plates with optional metadata (permit type, expiry, lot/zone, notes), so that the system knows which vehicles are permitted to park.

**US3:** As an **admin**, I want to view uploaded registry records and enforcement-related data through the web UI, so that I can review and manage system data.

**US4:** As an **admin**, I want uploaded plate lists to be validated and normalized (case, whitespace, dashes), so that matching is consistent.

**US5:** As an **admin**, I want to configure jurisdiction-specific plate constraints (allowed characters, forbidden substitutions), so that recognition errors are reduced.

**US6:** As an **admin**, I want to define valid plate formats and length rules per jurisdiction, so that invalid or impossible plate strings can be rejected.

**US7:** As an **admin**, I want to manage user roles (admin vs operator), so that only authorized users can modify registry data.

**US8:** As an **admin**, I want to view audit logs and version history of registry changes, so that modifications can be tracked and reviewed.

**US9:** As an **admin**, I want to export events and violations to CSV/XLSX, so that reports can be generated externally.

---

## B. Mobile App — Enforcement Scanning & Recognition (Operator)

**US10:** As an **operator**, I want to use a mobile app available on either Android or iOS, so that the system is compatible with the most common smartphone platforms.

**US11:** As an **operator**, I want to start a scanning session with a single tap, so that enforcement is quick and simple.

**US12:** As an **operator**, I want the app to run continuously and hands-free while I walk through a parking lot, so that I do not need to stop or manually capture images.

**US13:** As an **operator**, I want license plates to be detected and recognized automatically from the live camera feed, so that enforcement does not require manual aiming.

**US14:** As an **operator**, I want recognition to remain stable while I am walking, so that plates are not misread due to motion.

**US15:** As an **operator**, I want ambiguous characters (e.g., O vs 0, S vs 5) to be handled using confidence scores and jurisdiction rules, so that recognition accuracy improves.

**US16:** As an **operator**, I want the app to perform recognition and matching on-device, so that enforcement works without constant network connectivity.

---

## C. Cloud Backend — Sync, Matching, and Enforcement Workflow

**US17:** As an **operator**, I want the app to sync the latest authorized plate registry and jurisdiction constraints from the cloud, so that enforcement decisions use up-to-date data.

**US18:** As an **operator**, I want recognized plates to be matched locally against the synced registry, so that results are fast and network-independent.

**US19:** As an **operator**, I want authorized plates to be clearly indicated during scanning, so that I can immediately confirm valid vehicles.

**US20:** As an **operator**, I want unauthorized plates to generate a potential violation record, so that enforcement action can proceed.

**US21:** As an **operator**, I want evidence to be captured for violations (plate crop, scene image, timestamp, confidence, location if allowed), so that violations include proof.

**US22:** As an **operator**, I want violations and evidence to be queued locally when offline and uploaded when connectivity is restored, so that enforcement remains reliable.

**US23:** As an **external reviewer**, I want to access uploaded violation records with supporting evidence, so that ticket issuance can be reviewed and decided.

---

## D. Security, Privacy, and Compliance

**US24:** As an **admin**, I want all data to be encrypted in transit and at rest, so that sensitive information is protected.

**US25:** As an **admin**, I want access and administrative actions to be logged, so that the system is accountable.

**US26:** As an **admin**, I want data retention and minimization policies to be enforced, so that privacy and legal requirements are met.
