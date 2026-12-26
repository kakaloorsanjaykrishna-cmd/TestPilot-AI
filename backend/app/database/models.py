
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    DateTime,
    ForeignKey,
    JSON,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.base import Base


# ============================================================
# 1. PROJECT MODEL
# ============================================================

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    application_url = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="active")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    requirements = relationship(
        "Requirement",
        back_populates="project"
    )

    executions = relationship(
        "TestExecution",
        back_populates="project"
    )


# ============================================================
# 2. REQUIREMENT MODEL
# ============================================================

class Requirement(Base):
    __tablename__ = "requirements"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    priority = Column(String(50), default="medium")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    project = relationship(
        "Project",
        back_populates="requirements"
    )

    test_cases = relationship(
        "TestCase",
        back_populates="requirement"
    )


# ============================================================
# 3. TEST CASE MODEL
# ============================================================

class TestCase(Base):
    __tablename__ = "test_cases"

    id = Column(Integer, primary_key=True, index=True)

    requirement_id = Column(
        Integer,
        ForeignKey("requirements.id"),
        nullable=False
    )

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    steps = Column(JSON, nullable=False)
    expected_result = Column(Text, nullable=True)
    priority = Column(String(50), default="medium")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    requirement = relationship(
        "Requirement",
        back_populates="test_cases"
    )

    results = relationship(
        "TestResult",
        back_populates="test_case"
    )


# ============================================================
# 4. TEST EXECUTION MODEL
# ============================================================

class TestExecution(Base):
    __tablename__ = "test_executions"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    test_suite_name = Column(String(255), nullable=False)
    status = Column(String(50), default="pending")

    total_tests = Column(Integer, default=0)
    passed_tests = Column(Integer, default=0)
    failed_tests = Column(Integer, default=0)

    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    project = relationship(
        "Project",
        back_populates="executions"
    )

    results = relationship(
        "TestResult",
        back_populates="execution"
    )

    reports = relationship(
        "TestReport",
        back_populates="execution"
    )


# ============================================================
# 5. TEST RESULT MODEL
# ============================================================

class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(Integer, primary_key=True, index=True)

    execution_id = Column(
        Integer,
        ForeignKey("test_executions.id"),
        nullable=False
    )

    test_case_id = Column(
        Integer,
        ForeignKey("test_cases.id"),
        nullable=False
    )

    status = Column(String(50), nullable=False)
    actual_result = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    duration_seconds = Column(Float, nullable=True)
    screenshot_path = Column(String(500), nullable=True)

    # Browser failure evidence stored as JSON.
    browser_evidence = Column(JSON, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    execution = relationship(
        "TestExecution",
        back_populates="results"
    )

    test_case = relationship(
        "TestCase",
        back_populates="results"
    )

    failure_analysis = relationship(
        "FailureAnalysis",
        back_populates="test_result",
        uselist=False
    )

    __table_args__ = (
        Index(
            "ix_test_results_execution_status",
            "execution_id",
            "status"
        ),
    )


# ============================================================
# 6. FAILURE ANALYSIS MODEL
# ============================================================

class FailureAnalysis(Base):
    __tablename__ = "failure_analyses"

    id = Column(Integer, primary_key=True, index=True)

    test_result_id = Column(
        Integer,
        ForeignKey("test_results.id"),
        unique=True,
        nullable=False
    )

    failure_category = Column(String(100), nullable=True)

    # Failure severity: critical, high, medium, low.
    severity = Column(String(50), nullable=True)

    root_cause = Column(Text, nullable=True)
    suggested_fix = Column(Text, nullable=True)

    # Severity intelligence details.
    severity_reason = Column(Text, nullable=True)
    severity_recommendation = Column(Text, nullable=True)

    confidence_score = Column(Float, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    test_result = relationship(
        "TestResult",
        back_populates="failure_analysis"
    )


# ============================================================
# 7. TEST REPORT MODEL
# ============================================================

class TestReport(Base):
    __tablename__ = "test_reports"

    id = Column(Integer, primary_key=True, index=True)

    execution_id = Column(
        Integer,
        ForeignKey("test_executions.id"),
        nullable=False
    )

    report_type = Column(String(50), default="html")
    file_path = Column(String(500), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    execution = relationship(
        "TestExecution",
        back_populates="reports"
    )
