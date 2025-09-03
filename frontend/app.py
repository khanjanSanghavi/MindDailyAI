import streamlit as st
import requests
import datetime

API_BASE = "http://127.0.0.1:8000/api"

def login(username, password):
    try:
        res = requests.post(f"{API_BASE}/login", json={"username": username, "password": password}, timeout=10)
        if res.status_code == 200:
            return res.json().get("access_token")
        else:
            return None
    except Exception:
        return None

def register(name, email, password):
    try:
        res = requests.post(f"{API_BASE}/register", json={"name": name, "email": email, "password": password}, timeout=10)
        return res.status_code == 200
    except Exception:
        return False

def get_profile(token):
    try:
        res = requests.get(f"{API_BASE}/profile", headers={"Authorization": f"Bearer {token}"}, timeout=10)
        if res.status_code == 200:
            return res.json()
        else:
            return None
    except Exception:
        return None

def update_profile(token, profile):
    try:
        res = requests.put(f"{API_BASE}/profile", json=profile, headers={"Authorization": f"Bearer {token}"}, timeout=10)
        return res.status_code == 200
    except Exception:
        return False

def chat_with_ai(token, prompt, state):
    try:
        payload = {"input": prompt, "state": state}
        res = requests.post(f"{API_BASE}/chat", json=payload, headers={"Authorization": f"Bearer {token}"}, timeout=10)
        if res.status_code == 200:
            return res.json().get("response", "Hmm, I’m thinking..."), res.json().get("state", state)
        elif res.status_code == 422:
            return "Input error: Please check your message and try again.", state
        else:
            return f"Error {res.status_code}: {res.text}", state
    except requests.exceptions.Timeout:
        return "The server took too long to respond. Please try again.", state
    except requests.exceptions.ConnectionError:
        return "Could not connect to the backend server. Is it running?", state
    except Exception as e:
        return f"Unexpected error: {e}", state

# ----------- CONFIG -------------
st.set_page_config(page_title="MindDaily AI", page_icon="🧠", layout="wide")

# ----------- SESSION STATE -------------
if "page" not in st.session_state:
    st.session_state.page = "login"
if "token" not in st.session_state:
    st.session_state.token = None
if "profile" not in st.session_state:
    st.session_state.profile = None
if "chat_history" not in st.session_state:
    st.session_state.chat_history = []
if "chat_state" not in st.session_state:
    st.session_state.chat_state = {}

# ----------- AUTH PAGES -------------
def show_login():
    st.title("🧠 MindDaily AI")
    st.subheader("Login to continue")
    with st.form("login_form"):
        username = st.text_input("Username")
        password = st.text_input("Password", type="password")
        login_btn = st.form_submit_button("Login")
    if login_btn:
        token = login(username, password)
        if token:
            st.session_state.token = token
            st.session_state.page = "dashboard"
            st.session_state.profile = get_profile(token)
            st.rerun()
        else:
            st.error("Invalid credentials or server error.")
    st.markdown("Don't have an account? [Register here](#)", unsafe_allow_html=True)
    if st.button("Go to Register"):
        st.session_state.page = "register"
        st.rerun()

def show_register():
    st.title("🧠 MindDaily AI")
    st.subheader("Register a new account")
    with st.form("register_form"):
        name = st.text_input("Name")
        email = st.text_input("Email")
        password = st.text_input("Password", type="password")
        register_btn = st.form_submit_button("Register")
    if register_btn:
        if register(name, email, password):
            st.success("Registration successful! Please log in.")
            st.session_state.page = "login"
            st.rerun()
        else:
            st.error("Registration failed. Try a different email or username.")
    if st.button("Back to Login"):
        st.session_state.page = "login"
        st.rerun()

# ----------- DASHBOARD -------------
def show_dashboard():
    st.sidebar.title(f"👤 {st.session_state.profile.get('name', 'User')}'s Dashboard")
    page = st.sidebar.radio("Navigate", ["Profile", "Chat", "Mood Tracker", "Logout"])
    if page == "Profile":
        show_profile()
    elif page == "Chat":
        show_chat()
    elif page == "Mood Tracker":
        show_mood_tracker()
    elif page == "Logout":
        st.session_state.page = "login"
        st.session_state.token = None
        st.session_state.profile = None
        st.session_state.chat_history = []
        st.session_state.chat_state = {}
        st.rerun()

def show_profile():
    st.title("👤 Your Profile")
    profile = st.session_state.profile or {}
    st.json(profile)
    with st.expander("Update Profile"):
        age = st.number_input("Age", 10, 100, profile.get("age", 25))
        gender = st.selectbox("Gender", ["Male", "Female", "Other"], index=1)
        sleep = st.slider("Sleep (hrs)", 0, 12, profile.get("sleep", 7))
        stress = st.selectbox("Stress Level", ["low", "medium", "high"], index=1)
        if st.button("Save Profile"):
            new_profile = {
                "age": age,
                "gender": gender,
                "sleep": sleep,
                "stress": stress,
            }
            if update_profile(st.session_state.token, new_profile):
                st.session_state.profile = new_profile
                st.success("Profile updated!")
            else:
                st.error("Failed to update profile.")

def show_chat():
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
        st.session_state.chat_history.append(("user", prompt))
        st.chat_message("user").markdown(prompt)
        # Use last state or start new
        state = st.session_state.chat_state or {
            "input": prompt,
            "currinput": prompt,
            "sentiment": 1,
            "empathy": "",
            "response": "",
            "profile": st.session_state.profile,
            "profile_prompt": "",
            "safety": "",
            "safe": True,
            "psychologist_session": [],
            "memory": {},
            "exit": False,
            "stage": "psychologist"
        }
        bot_reply, new_state = chat_with_ai(st.session_state.token, prompt, state)
        st.session_state.chat_history.append(("bot", bot_reply))
        st.session_state.chat_state = new_state
        st.chat_message("assistant").markdown(bot_reply)

def show_mood_tracker():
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

# ----------- MAIN ROUTER -------------
if st.session_state.page == "login":
    show_login()
elif st.session_state.page == "register":
    show_register()
elif st.session_state.page == "dashboard":
    show_dashboard()

# ----------- FOOTER -------------
st.sidebar.markdown("---")
st.sidebar.markdown(
    "Made by Khanjan Sanghavi, Priyank Wadiwala, Akshan Khanna"
)
st.sidebar.markdown("Under Guidance of Dr. Rupam Gupta")