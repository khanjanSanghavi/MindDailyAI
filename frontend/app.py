import streamlit as st
import requests
import datetime

# ----------- CONFIG -------------
st.set_page_config(page_title="MindDaily AI", page_icon="🧠", layout="wide")

# Dummy auth (replace with DB/auth later)
USERS = {"test": "1234"}



# ----------- LOGIN -------------
if "logged_in" not in st.session_state:
    st.session_state.logged_in = False

if not st.session_state.logged_in:
    st.title("🧠 MindDaily AI")
    st.subheader("Login to continue")

    login_form = st.form("login_form")
    with login_form:
        username = st.text_input("Username")
        password = st.text_input("Password", type="password")
        login_btn = st.form_submit_button("Login")
    if login_btn:
        if username in USERS and USERS[username] == password:
            st.session_state.logged_in = True
            st.session_state.username = username
            st.session_state.chat_history = []
            st.rerun()  # Immediately rerun to show dashboard
        else:
            st.error("Invalid credentials")
            st.stop()
    if not st.session_state.logged_in:
        st.stop()


# ----------- DASHBOARD -------------
st.sidebar.title(f"👤 {st.session_state.username}'s Dashboard")
page = st.sidebar.radio("Navigate", ["Profile", "Chat", "Mood Tracker"])

# Dummy profile (can fetch from backend later)
if "profile" not in st.session_state:
    st.session_state.profile = {
        "age": 25,
        "gender": "Female",
        "stress": "medium",
        "sleep": 7,
    }


# ----------- PROFILE PAGE -------------
if page == "Profile":
    st.title("👤 Your Profile")
    st.json(st.session_state.profile)
    with st.expander("Update Profile"):
        age = st.number_input("Age", 10, 100, st.session_state.profile["age"])
        gender = st.selectbox("Gender", ["Male", "Female", "Other"], index=1)
        sleep = st.slider("Sleep (hrs)", 0, 12, st.session_state.profile["sleep"])
        stress = st.selectbox("Stress Level", ["low", "medium", "high"], index=1)

        if st.button("Save Profile"):
            st.session_state.profile = {
                "age": age,
                "gender": gender,
                "sleep": sleep,
                "stress": stress,
            }
            st.success("Profile updated!")


# ----------- CHAT PAGE -------------
elif page == "Chat":
    st.title("💬 Talk to your Psychologist")
    st.markdown("Your AI therapist is here to listen 💙")

    for entry in st.session_state.chat_history:
        role, text = entry
        if role == "user":
            st.chat_message("user").markdown(text)
        else:
            st.chat_message("assistant").markdown(text)

    prompt = st.chat_input("How are you feeling today?")
    if prompt:
        # Add user msg
        st.session_state.chat_history.append(("user", prompt))
        st.chat_message("user").markdown(prompt)

        # Build a flat state dict for the backend
        state = {
            "input": prompt,
            "currinput": prompt,
            "sentiment": 1,  # or use a sentiment analysis function
            "empathy": "",
            "response": "",
            "profile": {
                "known": True,
                "age": st.session_state.profile.get("age", 25),
                "gender": st.session_state.profile.get("gender", "Other"),
                "sleep": st.session_state.profile.get("sleep", 7),
                "stress": st.session_state.profile.get("stress", "medium"),
            },
            "profile_prompt": "",
            "safety": "",
            "safe": True,
            "psychologist_session": [],
            "memory": {
                "last_input": "",
                "last_response": "",
                "history": [],
                "history_len": 0,
                "exited": False,
                "profile": {
                    "known": True,
                    "age": st.session_state.profile.get("age", 25),
                    "gender": st.session_state.profile.get("gender", "Other"),
                    "sleep": st.session_state.profile.get("sleep", 7),
                    "stress": st.session_state.profile.get("stress", "medium"),
                }
            },
            "exit": False,
            "stage": "psychologist"
        }
        payload = {
            "input": prompt,
            "state": state
        }
        try:
            res = requests.post("http://127.0.0.1:8000/api/chat", json=payload, timeout=10)
            if res.status_code == 200:
                bot_reply = res.json().get("response", "Hmm, I’m thinking...")
            elif res.status_code == 422:
                bot_reply = "Input error: Please check your message and try again."
            else:
                bot_reply = f"Error {res.status_code}: {res.text}"
        except requests.exceptions.Timeout:
            bot_reply = "The server took too long to respond. Please try again."
        except requests.exceptions.ConnectionError:
            bot_reply = "Could not connect to the backend server. Is it running?"
        except Exception as e:
            bot_reply = f"Unexpected error: {e}"

        # Add bot reply
        st.session_state.chat_history.append(("bot", bot_reply))
        st.chat_message("assistant").markdown(bot_reply)


# ----------- MOOD TRACKER PAGE -------------
elif page == "Mood Tracker":
    st.title("📊 Mood Tracker")
    st.markdown("A look at your emotions over time.")

    if st.session_state.chat_history:
        data = []
        for i, (role, text) in enumerate(st.session_state.chat_history):
            if role == "user":
                sentiment = 1 if "happy" in text.lower() else -1 if "sad" in text.lower() else 0
                data.append({"time": i, "sentiment": sentiment})

        if data:
            import pandas as pd
            import altair as alt
            df = pd.DataFrame(data)
            chart = alt.Chart(df).mark_line(point=True).encode(
                x="time", y="sentiment"
            ).properties(title="Sentiment Over Time")
            st.altair_chart(chart, use_container_width=True)
        else:
            st.info("No user messages yet.")
    else:
        st.info("Start chatting to track your mood.")
# ----------- FOOTER -------------
st.sidebar.markdown("---")
st.sidebar.markdown(
    "Made by \n Khanjan Sanghavi , Priyank Wadiwala , Akshan Khanna]"
)
st.sidebar.markdown("Under Guidance of \n Dr. Rupam Gupta")