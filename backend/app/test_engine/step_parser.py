
class StepParser:
    """
    Converts supported natural-language test instructions
    into explicitly allowed Playwright actions.

    Supported workflows:
    1. SauceDemo login workflow
    2. Controlled locator failure testing
    """

    @staticmethod
    def parse(steps: list[str]) -> list[dict]:

        structured_steps = []

        for step in steps:

            instruction = step.strip().lower()

            # ------------------------------------------------
            # 1. Navigate to login page
            # ------------------------------------------------

            if "navigate to the login page" in instruction:

                structured_steps.append({
                    "action": "navigate",
                    "value": "/"
                })

            # ------------------------------------------------
            # 2. Enter valid username
            # ------------------------------------------------

            elif "enter username: standard_user" in instruction:

                structured_steps.append({
                    "action": "fill",
                    "selector": "#user-name",
                    "value": "standard_user"
                })

            # ------------------------------------------------
            # 3. Enter valid password
            # ------------------------------------------------

            elif "enter password: secret_sauce" in instruction:

                structured_steps.append({
                    "action": "fill",
                    "selector": "#password",
                    "value": "secret_sauce"
                })

            # ------------------------------------------------
            # 4. Enter controlled invalid username locator
            # ------------------------------------------------

            elif "enter invalid username" in instruction:

                structured_steps.append({
                    "action": "fill",
                    "selector": "#invalid-user-name",
                    "value": "wrong_user"
                })

            # ------------------------------------------------
            # 5. Click login button
            # ------------------------------------------------

            elif "click the login button" in instruction:

                structured_steps.append({
                    "action": "click",
                    "selector": "#login-button"
                })

            # ------------------------------------------------
            # 6. Verify products page
            # ------------------------------------------------

            elif "verify that the products page is displayed" in instruction:

                structured_steps.append({
                    "action": "assert_visible",
                    "selector": ".inventory_list"
                })

            # ------------------------------------------------
            # 7. Unsupported instruction
            # ------------------------------------------------

            else:

                raise ValueError(
                    f"Unsupported natural-language test step: {step}"
                )

        return structured_steps
