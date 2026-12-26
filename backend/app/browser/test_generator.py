
import re
from uuid import uuid4


class TestGenerator:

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

        if any(word in normalized for word in [
            "login", "sign in", "signin"
        ]):
            add_test(
                "Login page availability",
                "Verify that the login page loads.",
                [
                    {"action": "navigate", "value": "/login"},
                    {"action": "assert_visible", "selector": "form"}
                ],
                "The login form is visible."
            )

            add_test(
                "Login form fields",
                "Verify that the login form contains input fields.",
                [
                    {"action": "navigate", "value": "/login"},
                    {
                        "action": "assert_visible",
                        "selector": "input"
                    }
                ],
                "The login form contains an input field."
            )

        if any(word in normalized for word in [
            "register", "registration", "sign up", "signup"
        ]):
            add_test(
                "Registration page availability",
                "Verify that the registration form is available.",
                [
                    {"action": "navigate", "value": "/register"},
                    {"action": "assert_visible", "selector": "form"}
                ],
                "The registration form is visible."
            )

        if any(word in normalized for word in [
            "search", "find"
        ]):
            add_test(
                "Search field availability",
                "Verify that a search field is available.",
                [
                    {
                        "action": "assert_visible",
                        "selector": "input[type='search']"
                    }
                ],
                "A search field is visible."
            )

        if not test_cases:
            add_test(
                "Application availability",
                "Verify that the application page loads.",
                [
                    {"action": "assert_visible", "selector": "body"}
                ],
                "The application body is visible."
            )

        return test_cases
