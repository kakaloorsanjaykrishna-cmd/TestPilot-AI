
from typing import Any


class SeverityAssessmentAgent:
    """
    Determines software test failure severity using:
    - Failure category
    - Test priority
    - Business impact
    - Error information
    - Browser evidence

    Severity levels:
    critical, high, medium, low
    """

    SEVERITY_LEVELS = {
        "critical": 4,
        "high": 3,
        "medium": 2,
        "low": 1
    }

    CRITICAL_TERMS = [
        "payment processing unavailable",
        "payment failure",
        "data loss",
        "security breach",
        "application completely unavailable",
        "all users cannot login",
        "production database unavailable"
    ]

    HIGH_TERMS = [
        "login failure",
        "authentication failure",
        "checkout failure",
        "core functionality unavailable",
        "api unavailable",
        "server error",
        "application error"
    ]

    LOW_TERMS = [
        "incorrect heading",
        "minor ui issue",
        "cosmetic issue",
        "text alignment",
        "font size",
        "color mismatch"
    ]

    def assess(self, failure_data: dict[str, Any]) -> dict:

        category = (
            failure_data.get("failure_category") or "unknown"
        ).lower()

        test_title = (
            failure_data.get("test_title") or ""
        ).lower()

        error_message = (
            failure_data.get("error_message") or ""
        ).lower()

        expected_result = (
            failure_data.get("expected_result") or ""
        ).lower()

        business_impact = (
            failure_data.get("business_impact") or ""
        ).lower()

        test_priority = (
            failure_data.get("test_priority") or "medium"
        ).lower()

        combined_text = " ".join([
            test_title,
            error_message,
            expected_result,
            business_impact
        ])

        # ----------------------------------------------------
        # 1. Critical business impact
        # ----------------------------------------------------

        if any(term in combined_text for term in self.CRITICAL_TERMS):

            severity = "critical"

            reason = (
                "The failure indicates a potentially severe "
                "business or application availability impact."
            )

        # ----------------------------------------------------
        # 2. High business impact
        # ----------------------------------------------------

        elif any(term in combined_text for term in self.HIGH_TERMS):

            severity = "high"

            reason = (
                "The failure affects an important application "
                "functionality and should be investigated promptly."
            )

        # ----------------------------------------------------
        # 3. Low impact issues
        # ----------------------------------------------------

        elif any(term in combined_text for term in self.LOW_TERMS):

            severity = "low"

            reason = (
                "The failure appears to affect a cosmetic or "
                "minor user-interface behavior."
            )

        # ----------------------------------------------------
        # 4. Category-based assessment
        # ----------------------------------------------------

        elif category == "application_error":

            severity = "high"

            reason = (
                "An application-level error requires "
                "prompt investigation."
            )

        elif category == "authentication_issue":

            severity = "high"

            reason = (
                "Authentication functionality appears to be affected."
            )

        elif category == "network_error":

            severity = "high"

            reason = (
                "A network failure may prevent application functionality."
            )

        elif category == "locator_issue":

            severity = "medium"

            reason = (
                "A browser locator failure prevents the requested "
                "automated interaction. Business impact is not "
                "established by the available evidence."
            )

        elif category == "assertion_failure":

            severity = "medium"

            reason = (
                "The application behavior did not match the expected "
                "test condition."
            )

        elif category == "timeout":

            severity = "medium"

            reason = (
                "A browser operation exceeded its timeout. "
                "The underlying business impact is not yet established."
            )

        elif category == "test_step_parser_error":

            severity = "low"

            reason = (
                "The test instruction is unsupported by the current "
                "test parser. This is an automation limitation rather "
                "than confirmed application failure."
            )

        else:

            severity = "medium"

            reason = (
                "Insufficient evidence is available to determine "
                "the exact business impact."
            )

        # ----------------------------------------------------
        # 5. Priority adjustment
        # ----------------------------------------------------

        # A high-priority test can increase a medium/low assessment
        # by one level, but cannot automatically make it critical.

        if test_priority == "high":

            if severity == "low":
                severity = "medium"

            elif severity == "medium":
                severity = "high"

            reason += (
                " The test is marked high priority, so its "
                "severity has been increased by one level."
            )

        # ----------------------------------------------------
        # 6. Generate recommendation
        # ----------------------------------------------------

        recommendations = {
            "critical": (
                "Escalate immediately. Investigate the affected "
                "business functionality and validate recovery."
            ),

            "high": (
                "Prioritize investigation and resolve the affected "
                "application functionality."
            ),

            "medium": (
                "Investigate the failure, verify its impact, and "
                "include the fix in the appropriate development cycle."
            ),

            "low": (
                "Record the issue and schedule a minor correction "
                "when appropriate."
            )
        }

        return {
            "severity": severity,
            "severity_score": self.SEVERITY_LEVELS[severity],
            "severity_reason": reason,
            "severity_recommendation": recommendations[severity]
        }
