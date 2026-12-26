
from langgraph.graph import StateGraph, START, END

from app.graph.failure_state import FailureAnalysisState
from app.graph.failure_nodes import analyze_failure_node


def build_failure_analysis_graph():

    graph = StateGraph(FailureAnalysisState)

    graph.add_node(
        "analyze_failure",
        analyze_failure_node
    )

    graph.add_edge(START, "analyze_failure")
    graph.add_edge("analyze_failure", END)

    return graph.compile()


failure_analysis_graph = build_failure_analysis_graph()
