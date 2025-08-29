from langgraph.graph import StateGraph,END
from llm.nodes import input_node, safety_node, sentiment_node ,empathy_node, gather_required_information, psychologist_node, memory_node
from typing import TypedDict


class chatState(TypedDict,total=False):
    input: str
    currinput: str
    sentiment: int
    empathy: str
    response: str
    profile: dict
    profile_prompt: str
    safety: str
    safe: bool
    psychologist_session: list
    memory: dict
    exit: bool
    
    
def route_after_safety(state: chatState) -> str:
    # If unsafe or exit was set, we stop early at END
    if not state.get("safe", True) or state.get("exit"):
        return "END"
    return "sentiment"

def build_graph():
    g = StateGraph(chatState)

    # nodes
    g.add_node("input", input_node) # type: ignore
    g.add_node("safety", safety_node) # type: ignore
    g.add_node("sentiment", sentiment_node)    # type: ignore
    g.add_node("empathy", empathy_node) # type: ignore
    g.add_node("gather_required_information", gather_required_information) # type: ignore
    g.add_node("psychologist", psychologist_node) # type: ignore
    g.add_node("memory", memory_node) # type: ignore

    # entry
    g.set_entry_point("input")
    g.add_edge("input", "safety")

    # if unsafe => END; else continue
    g.add_conditional_edges(
        "safety",
        route_after_safety,
        {
            "END": END,
            "sentiment": "sentiment",
        },
    )

    # normal path
    g.add_edge("sentiment", "empathy")
    g.add_edge("empathy", "gather_required_information")
    g.add_edge("gather_required_information", "psychologist")
    g.add_edge("psychologist", "memory")
    g.add_edge("memory", END)

    return g.compile()


# def route_from_safety(state: chatState) -> str:
#     """Decide whether to run the full flow or short loop."""
#     # If profile not built yet → run full flow
#     if not state.get("profile"):
#         return "sentiment"
#     # Otherwise, go straight to psychologist for ongoing chats
#     return "psychologist"

# def route_after_memory(state):
#     """Decide whether to loop back or end session."""
#     if state.get("exit"):
#         return END
#     return "input"

# def build_graph():
#     """
#     Build the state graph for the LLM application.
#     """
#     graph = StateGraph(chatState) #type:ignore

#     # Define nodes
#     graph.add_node("input", input_node)
#     #TODO : make the safety node run on every user input 
#     graph.add_node("safety", safety_node)
#     graph.add_node("sentiment", sentiment_node)
#     graph.add_node("empathy", empathy_node)
#     graph.add_node("gather_required_information", gather_required_information)
#     graph.add_node("psychologist", psychologist_node)
#     graph.add_node("memory", memory_node)
    

#     # Define edges
#     graph.set_entry_point("input")
#     graph.add_edge("input", "safety")
    
#     graph.add_conditional_edges(
#         "safety",
#         route_from_safety,
#         {
#             "sentiment": "sentiment",
#             "psychologist": "psychologist",
#         },
#     )
    
#     graph.add_edge("sentiment", "empathy")
#     graph.add_edge("empathy", "gather_required_information")
#     graph.add_edge("gather_required_information", "psychologist")
#     graph.add_edge("psychologist", "memory")
#     graph.add_conditional_edges(
#         "memory",
#         route_after_memory,
#         {
#             "input": "input",
#             END: END,
#         },
#     )
    
#     return graph.compile()

