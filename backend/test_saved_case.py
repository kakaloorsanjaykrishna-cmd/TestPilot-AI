
from app.database.connection import SessionLocal
from app.database.repositories import test_case_repository
from app.test_engine.test_runner import TestRunner

db = SessionLocal()

try:
    # Retrieve the actual test case from PostgreSQL
    test_case = test_case_repository.get_by_id(db, 1)

    if not test_case:
        raise ValueError("Test case ID 1 was not found")

    test_case_data = {
        "id": test_case.id,
        "title": test_case.title,
        "description": test_case.description,
        "steps": test_case.steps,
        "expected_result": test_case.expected_result
    }

    # Execute using Playwright
    runner = TestRunner(
        base_url="https://www.saucedemo.com/"
    )

    result = runner.run_test(test_case_data)

    print("\nTEST EXECUTION RESULT")
    print("=====================")
    print(result)

finally:
    db.close()
