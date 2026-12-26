
from datetime import datetime, timezone
from pathlib import Path
from html import escape

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.database.models import TestResult, FailureAnalysis
from app.database.repositories import (
    execution_repository,
    report_repository
)


def get_report(db: Session, report_id: int):
    report = report_repository.get_by_id(db, report_id)

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return report


def get_execution_reports(db: Session, execution_id: int):
    execution = execution_repository.get_by_id(
        db, execution_id
    )

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    return report_repository.get_by_execution(
        db, execution_id
    )


def generate_execution_report(db: Session, execution_id: int):

    # --------------------------------------------------------
    # 1. Retrieve execution
    # --------------------------------------------------------

    execution = execution_repository.get_by_id(
        db, execution_id
    )

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    # --------------------------------------------------------
    # 2. Retrieve test results
    # --------------------------------------------------------

    results = (
        db.query(TestResult)
        .filter(TestResult.execution_id == execution_id)
        .order_by(TestResult.id.asc())
        .all()
    )

    total = len(results)

    passed = sum(
        1 for result in results
        if result.status == "passed"
    )

    failed = sum(
        1 for result in results
        if result.status == "failed"
    )

    other = total - passed - failed

    pass_rate = (
        passed / total * 100
        if total else 0
    )

    failure_rate = (
        failed / total * 100
        if total else 0
    )

    # --------------------------------------------------------
    # 3. Retrieve failure analyses
    # --------------------------------------------------------

    result_ids = [result.id for result in results]

    analyses = []

    if result_ids:
        analyses = (
            db.query(FailureAnalysis)
            .filter(
                FailureAnalysis.test_result_id.in_(result_ids)
            )
            .all()
        )

    analysis_map = {
        analysis.test_result_id: analysis
        for analysis in analyses
    }

    # --------------------------------------------------------
    # 4. Severity distribution
    # --------------------------------------------------------

    severity_levels = [
        "critical",
        "high",
        "medium",
        "low"
    ]

    severity_counts = {
        level: 0
        for level in severity_levels
    }

    category_counts = {}

    for analysis in analyses:

        severity = (
            analysis.severity or "unclassified"
        ).lower()

        if severity in severity_counts:
            severity_counts[severity] += 1

        category = (
            analysis.failure_category or "unknown"
        )

        category_counts[category] = (
            category_counts.get(category, 0) + 1
        )

    severity_rows = ""

    for severity in severity_levels:

        severity_rows += f"""
        <tr>
            <td>{escape(severity.upper())}</td>
            <td>{severity_counts[severity]}</td>
        </tr>
        """

    category_rows = ""

    for category, count in sorted(category_counts.items()):

        category_rows += f"""
        <tr>
            <td>{escape(category)}</td>
            <td>{count}</td>
        </tr>
        """

    if not category_rows:
        category_rows = """
        <tr><td colspan="2">No failure categories available.</td></tr>
        """

    # --------------------------------------------------------
    # 5. Generate detailed failure intelligence
    # --------------------------------------------------------

    failure_rows = ""

    for result in results:

        if result.status != "failed":
            continue

        analysis = analysis_map.get(result.id)

        test_case = result.test_case

        title = escape(
            test_case.title if test_case else "Unknown test"
        )

        severity = (
            analysis.severity.upper()
            if analysis and analysis.severity
            else "UNASSESSED"
        )

        category = (
            analysis.failure_category
            if analysis and analysis.failure_category
            else "Not classified"
        )

        root_cause = (
            analysis.root_cause
            if analysis and analysis.root_cause
            else result.error_message or "Not available"
        )

        suggested_fix = (
            analysis.suggested_fix
            if analysis and analysis.suggested_fix
            else "Manual investigation required."
        )

        severity_reason = (
            analysis.severity_reason
            if analysis and analysis.severity_reason
            else "Severity assessment not available."
        )

        recommendation = (
            analysis.severity_recommendation
            if analysis and analysis.severity_recommendation
            else "Investigate this failure."
        )

        screenshot_path = (
            result.screenshot_path or
            (
                (result.browser_evidence or {}).get(
                    "screenshot_path"
                )
            )
        )

        screenshot_reference = (
            escape(str(screenshot_path))
            if screenshot_path
            else "No screenshot captured"
        )

        failure_rows += f"""
        <section class="failure-card">
            <h3>{title}</h3>

            <p><strong>Result ID:</strong> {result.id}</p>
            <p><strong>Severity:</strong>
                <span class="severity">
                    {escape(severity)}
                </span>
            </p>
            <p><strong>Failure Category:</strong>
                {escape(category)}
            </p>

            <h4>Root Cause</h4>
            <p>{escape(root_cause)}</p>

            <h4>Severity Reason</h4>
            <p>{escape(severity_reason)}</p>

            <h4>Suggested Fix</h4>
            <p>{escape(suggested_fix)}</p>

            <h4>Recommended Action</h4>
            <p>{escape(recommendation)}</p>

            <h4>Screenshot Evidence Path</h4>
            <p class="evidence">{screenshot_reference}</p>
        </section>
        """

    if not failure_rows:
        failure_rows = """
        <p>No failed tests were recorded in this execution.</p>
        """

    # --------------------------------------------------------
    # 6. Generate individual test result rows
    # --------------------------------------------------------

    report_rows = ""

    for result in results:

        test_case = result.test_case

        title = escape(
            test_case.title if test_case else "Unknown test"
        )

        status = escape(result.status.upper())

        duration = (
            f"{result.duration_seconds:.2f} seconds"
            if result.duration_seconds is not None
            else "N/A"
        )

        actual_result = escape(
            result.actual_result or "Not available"
        )

        error_message = escape(
            result.error_message or "None"
        )

        status_class = (
            "passed"
            if result.status == "passed"
            else "failed"
            if result.status == "failed"
            else "other"
        )

        report_rows += f"""
        <tr>
            <td>{result.id}</td>
            <td>{title}</td>
            <td>
                <span class="status {status_class}">
                    {status}
                </span>
            </td>
            <td>{escape(duration)}</td>
            <td>{actual_result}</td>
            <td>{error_message}</td>
        </tr>
        """

    if not report_rows:
        report_rows = """
        <tr>
            <td colspan="6">No test results found.</td>
        </tr>
        """

    # --------------------------------------------------------
    # 7. Generate HTML report
    # --------------------------------------------------------

    generated_at = datetime.now(
        timezone.utc
    ).strftime("%Y-%m-%d %H:%M:%S UTC")

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width, initial-scale=1.0">

<title>TestPilot AI - Execution Report #{execution.id}</title>

<style>

* {{
    box-sizing: border-box;
}}

body {{
    font-family: Arial, sans-serif;
    background: #f1f5f9;
    color: #1e293b;
    margin: 0;
    padding: 30px;
}}

.container {{
    max-width: 1200px;
    margin: auto;
    background: white;
    padding: 30px;
    border-radius: 12px;
}}

h1 {{
    color: #1d4ed8;
}}

h2 {{
    margin-top: 35px;
    color: #1e3a8a;
}}

.summary {{
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 15px;
    margin: 25px 0;
}}

.card {{
    padding: 20px;
    border-radius: 10px;
    background: #eff6ff;
}}

.card h2 {{
    margin: 0;
    font-size: 28px;
}}

.card p {{
    color: #64748b;
}}

.passed {{
    color: #166534;
    background: #dcfce7;
}}

.failed {{
    color: #991b1b;
    background: #fee2e2;
}}

.other {{
    color: #92400e;
    background: #fef3c7;
}}

.status, .severity {{
    padding: 5px 10px;
    border-radius: 20px;
    font-weight: bold;
}}

table {{
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
}}

th, td {{
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
    overflow-wrap: anywhere;
}}

th {{
    background: #f1f5f9;
}}

.failure-card {{
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 5px solid #dc2626;
    border-radius: 8px;
    padding: 20px;
    margin: 20px 0;
}}

.failure-card h3 {{
    color: #b91c1c;
}}

.failure-card h4 {{
    margin-bottom: 5px;
}}

.evidence {{
    overflow-wrap: anywhere;
    font-size: 13px;
}}

.footer {{
    margin-top: 35px;
    color: #64748b;
    border-top: 1px solid #e2e8f0;
    padding-top: 15px;
}}

@media (max-width: 700px) {{
    .summary {{
        grid-template-columns: repeat(2, 1fr);
    }}

    body {{
        padding: 10px;
    }}

    .container {{
        padding: 15px;
        overflow-x: auto;
    }}
}}

</style>
</head>

<body>

<div class="container">

<h1>TestPilot AI - Test Execution Report</h1>

<p><strong>Execution ID:</strong> {execution.id}</p>
<p><strong>Project ID:</strong> {execution.project_id}</p>
<p><strong>Test Suite:</strong>
{escape(execution.test_suite_name)}</p>
<p><strong>Execution Status:</strong>
{escape(execution.status.upper())}</p>

<div class="summary">

<div class="card">
<h2>{total}</h2>
<p>Total Tests</p>
</div>

<div class="card passed">
<h2>{passed}</h2>
<p>Passed</p>
</div>

<div class="card failed">
<h2>{failed}</h2>
<p>Failed</p>
</div>

<div class="card">
<h2>{pass_rate:.1f}%</h2>
<p>Pass Rate</p>
</div>

</div>

<h2>Execution Analytics</h2>

<p><strong>Pass Rate:</strong> {pass_rate:.1f}%</p>
<p><strong>Failure Rate:</strong> {failure_rate:.1f}%</p>
<p><strong>Other Results:</strong> {other}</p>

<h2>Failure Severity Distribution</h2>

<table>
<thead>
<tr>
<th>Severity</th>
<th>Count</th>
</tr>
</thead>
<tbody>
{severity_rows}
</tbody>
</table>

<h2>Failure Category Distribution</h2>

<table>
<thead>
<tr>
<th>Failure Category</th>
<th>Count</th>
</tr>
</thead>
<tbody>
{category_rows}
</tbody>
</table>

<h2>AI Failure Intelligence</h2>

{failure_rows}

<h2>Individual Test Results</h2>

<table>
<thead>
<tr>
<th>Result ID</th>
<th>Test Case</th>
<th>Status</th>
<th>Duration</th>
<th>Actual Result</th>
<th>Error</th>
</tr>
</thead>

<tbody>
{report_rows}
</tbody>
</table>

<div class="footer">
<p>Generated by TestPilot AI on {generated_at}</p>
<p>Automated software testing and failure intelligence platform.</p>
</div>

</div>
</body>
</html>
"""

    # --------------------------------------------------------
    # 8. Save HTML report
    # --------------------------------------------------------

    reports_directory = (
        Path(__file__).resolve().parents[1] / "reports"
    )

    reports_directory.mkdir(
        parents=True,
        exist_ok=True
    )

    report_path = reports_directory / (
        f"execution_{execution.id}_report.html"
    )

    report_path.write_text(
        html_content,
        encoding="utf-8"
    )

    # --------------------------------------------------------
    # 9. Save report metadata in PostgreSQL
    # --------------------------------------------------------

    return report_repository.create(
        db,
        {
            "execution_id": execution.id,
            "report_type": "html",
            "file_path": str(report_path.resolve())
        }
    )
