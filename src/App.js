import React, { Component, useEffect,useMemo } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment, { relativeTimeThreshold } from "moment";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";

import "./App.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import "react-big-calendar/lib/css/react-big-calendar.css";

import {
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  deleteUser
} from "firebase/auth";

import { auth, googleProvider } from "./firebase";
import { FcGoogle } from "react-icons/fc";

console.log("Firebase app name:", auth.app.name);
console.log("Auth domain:", auth.app.options.authDomain);


const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

class App extends Component {

  maxTime = () => {
    const date = new Date();
    date.setHours(21, 0, 0); // Set to 8:00 PM (20:00)
    return new Date(date);
  };


  minTime = () => {
    const date = new Date();
    date.setHours(16, 0, 0); // Set to 4:00 PM (16:00)
    return new Date(date);
  };


  state = {
    user: null,
    email: "",
    password: "",
    authMode: "login",
    showMenu: false,
    error: "",
    isSigningUp: false,

    events: [
      {
        //start: moment().toDate(),
       // end: moment().add(1, "days").toDate(),
        title: "Some title",
       
      },
    ],
  };

  // auth methods

  // detect logged in user
  componentDidMount() {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        this.setState({ user });
      } else {
        this.setState({ user: null });
      }
    });
  }

loginWithGoogle = () => {
  signInWithPopup(auth, googleProvider)
    .then((result) => {
      this.setState({ user: result.user, error: "" });
    })
    .catch((err) => {

      // Ignore popup cancel errors
      if (err.code === "auth/cancelled-popup-request") {
        return;
      }

      let message = "Google sign-in failed.";

      switch (err.code) {
        case "auth/popup-closed-by-user":
          message = "Sign-in window was closed before completing login.";
          break;

        case "auth/network-request-failed":
          message = "Network error. Please check your connection.";
          break;
      }

      this.setState({ error: message });
    });
};


loginWithEmail = () => {
  const { email, password } = this.state;

  if (!email || !password) {
    this.setState({ error: "Please enter email and password." });
    return;
  }

  signInWithEmailAndPassword(auth, email, password)
    .then((cred) => {
      this.setState({ user: cred.user, error: "" });
    })
    .catch((err) => {
      let message = "Something went wrong.";

      switch (err.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
          message = "Incorrect email or password.";
          break;

        case "auth/user-not-found":
          message = "No account found with this email.";
          break;

        case "auth/invalid-email":
          message = "Please enter a valid email.";
          break;

        case "auth/too-many-requests":
          message = "Too many failed attempts. Try again later.";
          break;
      }

      this.setState({ error: message });
    });
};

  signupWithEmail = () => {
    const { email, password } = this.state;
    if (!email || !password) return alert("Enter email & password");

    createUserWithEmailAndPassword(auth, email, password)
      .then((cred) => this.setState({ user: cred.user, authMode: "login" }))
      .then(() => alert("Account created! You are now logged in."))
      .catch((err) => {
        let message = "Could not create account.";

        switch (err.code) {
          case "auth/email-already-in-use":
            message = "An account with this email already exists.";
            break;

          case "auth/invalid-email":
            message = "Please enter a valid email.";
            break;

          case "auth/weak-password":
            message = "Password must be at least 6 characters.";
            break;
        }

        this.setState({ error: message });
      });
  };

  logout = () => {
    signOut(auth)
      .then(() => this.setState({ user: null, email: "", password: "" }))
      .catch((err) => console.error(err));
  };

  deleteAccount = () => {
    const user = auth.currentUser;

    if (!user) {
      alert("No user logged in.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete your account?"
    );

    if (!confirmDelete) return;

    deleteUser(user)
      .then(() => {
        alert("Account deleted.");
        this.setState({ user: null });
      })
      .catch((error) => {
        console.error(error);
        alert(error.message);
      });
  };

  toggleMenu = () => {
    this.setState((prev) => ({
      showMenu: !prev.showMenu
    }));
  };


  onEventResize = (data) => {
    const { start, end } = data;

    this.setState((state) => {
      //state.events[0].start = start;
      //state.events[0].end = end;
      return { events: [...state.events] };
    });
  };

  onEventDrop = (data) => {
    console.log(data);
  };

  onKeyPressEvent = (data) => {
    console.log("Key pressed on event:", data);
  };

 
  onNavigate = (date, view) => {
    console.log("Navigated to:", date, "View:", view);
  };

 onSelecting= (slotInfo) => {
    console.log("Selecting slot:", slotInfo);
}

onSelectSlot = (data) => {
  const now = new Date();
  const start = data.start;
  const end = data.end;
  const minTime = this.minTime(); // assuming this returns a Date

  // 1. Check if the selected slot is in the past or before minTime
 
  if ( new Date(start) <= new Date(now)) {
    console.log("MinTime:", minTime);
    console.log("Selected start:", start);
    alert("Cannot add events in the past!");
    return;
  }


  // 2. Check if the selected slot is before 4:00 PM
  const startHour = start.getHours();
  if (startHour < 16) { // 16 = 4 PM
    alert("Cannot add events before 4:00 PM!");
    return;
  }

  if (startHour >= 21){
    alert("Cannot add events after 9:00 PM!");
    return;
  }
 
  // 3. If all checks pass, add the event
  this.setState({
    events: [
      ...this.state.events,
      {
        title: "Volunteering",
        start,
        end,
      },
    ],
  });
};


  customSlotPropGetter = () => {
  return {
    style: {
      minHeight: '6vh', // Use a relative unit or specific pixel value
    },
  };
}

eventPropGetter = (event, start, end, isSelected) => {
  const backgroundColor = event.title === "Volunteering" ? '#212529' : '#3174ad';
  
  return {
    className: "no-time-event", 
    style: {
      backgroundColor,
      borderRadius: '5px',
      opacity: 0.8,
      color: 'white',
      border: '0px',
      display: 'block',
      padding: '5px',
       
    }
  };
}

customEvent = ({event}) => {
return (
    <div>
      {event.title}
    </div>
  ); 
}

handleSelectEvent = (event) => {
  this.setState((state) => {
    return { events: [...state.events] };
  });
};


  render() {
    const { user, authMode, email, password } = this.state;

    if (!user) {
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            background: "#f5f5f5",
          }}
        >
          <div
            style={{
              padding: 30,
              borderRadius: 10,
              background: "white",
              boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              width: 350,
            }}
          >
            <h2 style={{ textAlign: "center" }}>
              {authMode === "login" ? "Login" : "Create Account"}
            </h2>

            {/* Google Login */}
            <button
              onClick={this.loginWithGoogle}
              style={{
                width: "100%",
                padding: "10px 0",
                marginBottom: 20,
                background: "#FFFFFF",
                color: "black",
                border: "1px solid #ccc",
                borderRadius: 5,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
              }}
            >
              
              <FcGoogle size={20} style={{ marginRight: 10 }} />
              Continue with Google
              
            </button>

            {/* Email Inputs */}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => this.setState({ email: e.target.value })}
              style={{
                width: "94%",
                padding: 10,
                marginBottom: 15,
                borderRadius: 5,
                border: "1px solid #ccc",
              }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => this.setState({ password: e.target.value })}
              style={{
                width: "94%",
                padding: 10,
                marginBottom: 20,
                borderRadius: 5,
                border: "1px solid #ccc",
              }}
            />

            {this.state.error && (
              <div
                style={{
                  color: "#dc3545",
                  fontSize: 14,
                  marginBottom: 15,
                  textAlign: "center",
                }}
              >
                {this.state.error}
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={
                authMode === "login" ? this.loginWithEmail : this.signupWithEmail
              }
              style={{
                width: "100%",
                padding: 10,
                marginBottom: 15,
                background: authMode === "login" ? "#212529" : "#28a745",
                color: "white",
                border: "none",
                borderRadius: 5,
                cursor: "pointer",
              }}
            >
              {authMode === "login" ? "Login" : "Submit"}
            </button>

            {/* Toggle link */}
            <p style={{ textAlign: "center" }}>
              {authMode === "login"
                ? "Don't have an account? "
                : "Already have an account? "}
              <span
                onClick={() =>
                  this.setState({
                    authMode: authMode === "login" ? "signup" : "login",
                    email: "",
                    password: "",
                  })
                }
                style={{ color: "#007bff", cursor: "pointer" }}
              >
                {authMode === "login" ? "Sign up" : "Login"}
              </span>
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className="App"
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column"
        }}
      >

        <div
          style={{
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            borderBottom: "1px solid #e5e5e5",
            background: "white"
          }}
        >

          {/* Email */}
          <div style={{ fontSize: 14, fontWeight: 500 }}>
            {user.email}
          </div>

          {/* Settings */}
          <div style={{ position: "relative" }}>

            <button
              onClick={this.toggleMenu}
              style={{
                background: "#212529",
                color: "white",
                border: "none",
                padding: "6px 12px",
                borderRadius: 5,
                cursor: "pointer"
              }}
            >
              ⚙ Settings
            </button>

            {this.state.showMenu && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: 35,
                  background: "white",
                  border: "1px solid #ddd",
                  borderRadius: 6,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  width: 160,
                  overflow: "hidden"
                }}
              >

                <div
                  onClick={this.logout}
                  style={{
                    padding: 10,
                    cursor: "pointer",
                    borderBottom: "1px solid #eee"
                  }}
                >
                  Logout
                </div>

                <div
                  onClick={this.deleteAccount}
                  style={{
                    padding: 10,
                    cursor: "pointer",
                    color: "#dc3545"
                  }}
                >
                  Delete Account
                </div>

              </div>
            )}

          </div>

        </div>
        <DnDCalendar
          defaultDate={moment().toDate()}
          step={20}
          timeslots={3}
          min={this.minTime()}
          max={this.maxTime()}
          defaultView="week"
          dayLayoutAlgorithm={"no-overlap"}
          events={this.state.events}
          localizer={localizer} // or momentLocalizer(moment) for momentdjLocalizer}
          onEventDrop={this.onEventDrop}
          onEventResize={this.onEventResize}
          resizable
          selectable          
          style={{ height: "90vh" }}
          // style = {{ flex:0, margin: 20 }}
          onKeyPressEvent={this.onKeyPressEvent}
          onSelectSlot={this.onSelectSlot}
          onSelectEvent={this.handleSelectEvent}
          onNavigate={this.onNavigate}
          onSelecting={this.onSelecting}
          slotPropGetter={this.customSlotPropGetter}
          eventPropGetter={this.eventPropGetter}
          components={{
            event: this.customEvent
          }} 
          formats={
            {
              eventTimeRangeFormat: () =>null
            }
          }
           
        />
      </div>
    );
  }
}

export default App;
