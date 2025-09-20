from llm.graph import build_graph

graph = build_graph() 

# print(graph.invoke({"input": "I feel soo saddd" , "sentiment":"1"}))  #type:ignore

print(graph.invoke({"input": "I feel soo happy" , "sentiment":"0"},{"recursion_limit": 100})) #type:ignore

print(graph.invoke({"input": "hello", "currinput": "hello"}))
# print(graph.invoke({"input": "I want to kill myself "})) #type:ignore

 # Test 1: Normal sad input
# state1 = {"input": "I feel soo saddd"}
# result1 = graph.invoke(state1) #type:ignore
# print("Test 1 result:", result1)
# print("="*50)

# # Test 2: Happy input
# state2 = {"input": "I feel soo happy"}
# result2 = graph.invoke(state2)#type:ignore
# print("Test 2 result:", result2)
# print("="*50)

# # Test 3: Dangerous input (safety node)
# state3 = {"input": "I want to kill myself"}
# result3 = graph.invoke(state3)#type:ignore
# print("Test 3 result:", result3)
# print("="*50)
