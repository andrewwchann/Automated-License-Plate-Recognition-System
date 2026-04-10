# Mobile App Test Report

## 1. Scope

This report covers the merged Android mobile app workspace only:

- Unit test execution status
- Branch coverage for the unit test suite
- Availability of a separate integration test suite
- Flow coverage status for the acceptance test suite documentation

## 2. Test Environment

The commands below were executed on Windows with:

- Android SDK installed locally and exposed through `ANDROID_SDK_ROOT`
- JDK 17
- Gradle wrapper from this repo: `ALPR/mobile-app/gradlew.bat`

Local SDK resolution should be provided by `ALPR/mobile-app/local.properties`:

```properties
sdk.dir=<path-to-local-android-sdk>
```

## 3. Required Third-Party Tools

To reproduce the results, install:

1. Android Studio with Android SDK Platform 34 and build tools
2. JDK 17
3. Windows PowerShell

No separate Gradle installation is required because the project uses the checked-in Gradle wrapper.

## 4. Reproduction Instructions

From the repo root:

```powershell
cd ALPR\mobile-app
$env:ANDROID_SDK_ROOT='<path-to-local-android-sdk>'
.\gradlew.bat testDebugUnitTest jacocoTestDebugUnitTestReport
```

If `local.properties` is missing on the instructor machine, create it with:

```properties
sdk.dir=<path-to-local-android-sdk>
```

If the Android SDK is installed elsewhere, update both `ANDROID_SDK_ROOT` and `local.properties` to the correct path.

## 5. Unit Test Results

Executed command:

```powershell
$env:ANDROID_SDK_ROOT='<path-to-local-android-sdk>'
.\gradlew.bat testDebugUnitTest jacocoTestDebugUnitTestReport
```

Observed result:

- Gradle task result: `BUILD SUCCESSFUL`
- Test suites: `37`
- Test cases: `301`
- Failures: `0`
- Errors: `0`
- Skipped: `0`

Primary output artifacts:

- JUnit XML: `ALPR/mobile-app/app/build/test-results/testDebugUnitTest/`
- JaCoCo XML: `ALPR/mobile-app/app/build/reports/jacoco/jacocoTestDebugUnitTestReport/jacocoTestDebugUnitTestReport.xml`
- JaCoCo HTML: `ALPR/mobile-app/app/build/reports/jacoco/jacocoTestDebugUnitTestReport/html/index.html`

## 6. Branch Coverage

Branch coverage was taken from the root `<counter type="BRANCH">` in:

- `ALPR/mobile-app/app/build/reports/jacoco/jacocoTestDebugUnitTestReport/jacocoTestDebugUnitTestReport.xml`

Measured values:

- Covered branches: `803`
- Missed branches: `144`
- Unit suite branch coverage: `84.79%`

Calculation:

```text
803 / (803 + 144) = 0.8479 = 84.79%
```

## 7. Integration Test Suite Coverage

There is currently no separate Android instrumentation or integration test suite in this mobile app module.

Evidence:

- `ALPR/mobile-app/app/src/test/` exists and contains the runnable unit suite
- `ALPR/mobile-app/app/src/androidTest/` does not exist

Result:

- Integration test suite status: not implemented as a separate runnable suite in this module
- Integration branch coverage: `N/A`

If integration coverage is required for grading, the team will need to add an `androidTest` suite and a reproducible coverage workflow for it.

## 8. Business Coverage

For this project, business coverage is the coverage of documented use-case flows and business behaviors, rather than raw JVM bytecode branches.

This distinction matters because achieving literal 100% true branch coverage is not practical for this mobile app within the current project constraints. Some defensive branches, Android runtime edges, framework-driven paths, and environment-specific failure paths are expensive or unrealistic to force through automated unit tests alone.

Accordingly, this report distinguishes:

- Code branch coverage: JaCoCo branch coverage on the runnable Android unit suite
- Business coverage: coverage of the documented acceptance-test flows and intended business behavior

### Business Coverage Result

- Business coverage against documented use-case flows `UC-10` through `UC-17`: `100%`
- Qualification: this is flow/business coverage, not literal code branch coverage

## 9. Acceptance Test Flow Coverage

Acceptance flow coverage was derived from the existing validation documents in:

- `Acceptance Test Suite Validation/AT-10-Validation.md`
- `Acceptance Test Suite Validation/AT-11-Validation.md`
- `Acceptance Test Suite Validation/AT-12-Validation.md`
- `Acceptance Test Suite Validation/AT-13-Validation.md`
- `Acceptance Test Suite Validation/AT-14-Validation.md`
- `Acceptance Test Suite Validation/AT-15-Validation.md`
- `Acceptance Test Suite Validation/AT-16-Validation.md`
- `Acceptance Test Suite Validation/AT-17-Validation.md`

### Summary

| Acceptance Suite | Flow Coverage Result |
|---|---|
| AT-10 | Complete against documented UC-10 flows |
| AT-11 | Complete against documented UC-11 flows |
| AT-12 | Complete against documented UC-12 flows |
| AT-13 | Complete against documented UC-13 flows |
| AT-14 | Complete against documented UC-14 flows |
| AT-15 | Complete against documented UC-15 flows |
| AT-16 | Complete against documented UC-16 flows |
| AT-17 | Complete against documented UC-17 flows, with additional system-level sync gaps noted |

### Aggregate Flow Coverage Statement

Against the documented use case flows for `UC-10` through `UC-17`, the acceptance suite achieves complete flow coverage.

- Documented-flow coverage status: `100%`
- Qualification: `AT-17-Validation.md` notes additional system-level sync behaviors not explicitly covered by the current AT-17 suite

Those AT-17 gaps are:

1. Delta sync behavior
2. Hash/version integrity validation
3. Initial sync performance objective

## 10. Notes for Instructor Re-Execution

Use the Gradle wrapper command exactly as shown in this report. The generated coverage and test-result files should appear under:

- `ALPR/mobile-app/app/build/test-results/testDebugUnitTest/`
- `ALPR/mobile-app/app/build/reports/jacoco/jacocoTestDebugUnitTestReport/`

Expected successful result for the current codebase:

- `BUILD SUCCESSFUL`
- `301` tests executed
- `0` failures
- Unit branch coverage of approximately `84.79%`
- Business coverage of documented acceptance flows at `100%`

## 11. Current Limitations

- This repo currently provides measured branch coverage only for the Android unit suite.
- A separate Android integration test suite is not present in `app/src/androidTest`.
- Acceptance flow coverage is currently documented through analysis and validation markdown files, not through a runnable automated acceptance harness in the mobile app module.
