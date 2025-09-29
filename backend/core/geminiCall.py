from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv
import os

load_dotenv()
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY") #type:ignore

if not os.getenv("GOOGLE_API_KEY"):
    raise ValueError("GOOGLE_API_KEY environment variable is not set.")
else:
    print("GOOGLE_API_KEY is set.")

    llm = ChatGoogleGenerativeAI(
        model="models/gemini-2.5-flash",
    
    )



