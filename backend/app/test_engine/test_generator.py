
from uuid import uuid4


class TestGenerator:
    """
    Generates basic test cases from natural language requirements.

    This is a rule-based implementation.
    LLM-based generation will be added later.
    """

    @staticmethod
    def generate(requirement: str) -> list[dict]:
        if not requirement or not requirement.strip():
            raise ValueError("Requirement cannot be empty")

        text = requirement.strip()
        normalized = text.lower()

        test_cases = []

        def add_test(title, description, steps, expected):
            test_cases.append({
                "test_id": str(uuid4()),
                "title": title,
                "description": description,
                "steps": steps,
                "expected_result": expected,
                "priority": "high"
            })

        # Login test scenarios
        if any(word in normalized for word in [
            "login", "sign in", "signin"
        ]):
            add_test(
                "Login page availability",
                "Verify that the login page loads.",
                [
                    {
                        "action": "navigate",
                        "value": "/login"
                    },
                    {
                        "action": "assert_visible",
                        "selector": "form"
                    }
                ],
                "Login form should be visible."
            )

            add_test(
                "Login form validation",
                "Verify that required login fields exist.",
                [
                    {
                        "action": "navigate",
                        "value": "/login"
                    },
                    {
                        "action": "assert_visible",
                        "selector": "input"
                    }
                ],
                "Login input fields should be visible."
            )

        # Registration test scenarios
        if any(word in normalized for word in [
            "register", "registration", "sign up", "signup"
        ]):
            add_test(
                "Registration page availability",
                "Verify registration form availability.",
                [
                    {
                        "action": "navigate",
                        "value": "/register"
                    },
                    {
                        "action": "assert_visible",
                        "selector": "form"
                    }
                ],
                "Registration form should be visible."
            )

        # Search test scenarios
        if any(word in normalized for word in [
            "search", "find"
        ]):
            add_test(
                "Search field availability",
                "Verify search functionality availability.",
                [
                    {
                        "action": "assert_visible",
                        "selector": "input[type='search']"
                    }
                ],
                "Search field should be visible."
            )

        # Generic fallback
        if not test_cases:
            add_test(
                "Application availability",
                "Verify that the application page loads.",
                [
                    {
                        "action": "assert_visible",
                        "selector": "body"
                    }
                ],
                "Application body should be visible."
            )

        return test_cases
