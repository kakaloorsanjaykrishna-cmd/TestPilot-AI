
from playwright.sync_api import Page


class PageAnalyzer:

    @staticmethod
    def analyze(page: Page) -> dict:
        return {
            "url": page.url,
            "title": page.title(),
            "headings": PageAnalyzer.get_headings(page),
            "buttons": PageAnalyzer.get_buttons(page),
            "links": PageAnalyzer.get_links(page),
            "inputs": PageAnalyzer.get_inputs(page),
            "forms": PageAnalyzer.get_forms(page),
        }

    @staticmethod
    def get_headings(page: Page):
        return page.locator(
            "h1, h2, h3, h4, h5, h6"
        ).all_text_contents()

    @staticmethod
    def get_buttons(page: Page):
        return page.locator("button").evaluate_all(
            """
            elements => elements.map(element => ({
                text: element.innerText.trim(),
                type: element.type,
                disabled: element.disabled,
                ariaLabel: element.getAttribute('aria-label')
            }))
            """
        )

    @staticmethod
    def get_links(page: Page):
        return page.locator("a").evaluate_all(
            """
            elements => elements.map(element => ({
                text: element.innerText.trim(),
                href: element.href
            }))
            """
        )

    @staticmethod
    def get_inputs(page: Page):
        return page.locator("input, textarea, select").evaluate_all(
            """
            elements => elements.map(element => ({
                tag: element.tagName.toLowerCase(),
                type: element.type || null,
                name: element.name || null,
                placeholder: element.placeholder || null,
                required: element.required,
                disabled: element.disabled
            }))
            """
        )

    @staticmethod
    def get_forms(page: Page):
        return page.locator("form").evaluate_all(
            """
            elements => elements.map(element => ({
                action: element.action,
                method: element.method,
                inputCount: element.querySelectorAll(
                    'input, textarea, select'
                ).length
            }))
            """
        )
