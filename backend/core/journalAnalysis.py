# DON'T CHANGE THIS FILE no code speciially the prompt should not be changed without consulting gpt engineer
# don't try to solve the error in this file - just close the file and move on

from fastapi import Depends
from sympy import content
from core.geminiCall import llm
from sqlalchemy.orm import Session
from models.dbModels import User 
from core.db import get_db
def analyze_journal_entry(userId: int, entry: str , db:Session):
    user = db.query(User).filter(User.id == userId).first()
    if not user:
        raise ValueError("User not found")
    prompt =f"""
    you are a assisting a full fledge mental health app - built using so many llm calls - 
    what you will be provided with:
    you will get past gathered data about the user( which will include all analysis of his previous journal entary done by you in last call) and a new journal entry -
    
    What you need to extract from journal entary and prev data:
    1) basic information about user which should be remeberd for long time  - Age,gender,Sleep,Stress level,Mood,Anxity level,social interactions etc and make it's jason object 
    2)the gathred data you get has data about user in past in a way that recent event's are at end and past events are at start - you need to update this data with new journal entry in a way that you keep recent data more and keep on forgetting old data (by storing very limmited details of old data)- making space for new data
    4)Identify any potential triggers or stressors mentioned in the entry
    
    The structure of your responce should be:
    store alll basic information about user in "basic_info" key as jason object at the start of your responce 
    then the journal analysis in "journal_analysis" key as jason object
    then the identified triggers in "triggers" key as list of strings
    
    this is the data you have gathered about user till now :
    {user.gathered_data if user.gathered_data else "No previous data"} 
    and this is the new journal new journal entry of user:
    {entry}
    
    """ 
    response = llm.invoke(prompt)

# LangChain's ChatGoogleGenerativeAI returns an AIMessage object
    content = response.content if hasattr(response, "content") else str(response)

# Optionally, try parsing as JSON if the model returns JSON output
    try:
        import json
        parsed = json.loads(content) #type: ignore
        user.gathered_data = parsed  
    except json.JSONDecodeError:    #type: ignore
        user.gathered_data = {"raw_text": content}  #type: ignore   

        db.commit()
        return True
