import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";

function App() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    title: "",
    location: "",
    date: "",
    capacity: ""
  });

  // fetch events
  const fetchEvents = () => {
    fetch("http://localhost:5000/api/events")
      .then(res => res.json())
      .then(data => setEvents(data));
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // handle form typing
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // submit form → backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    await fetch("http://localhost:5000/api/events/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    fetchEvents(); // refresh events
    setForm({ title: "", location: "", date: "", capacity: "" });
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>Hudhuria Events 🎉</h1>

      <h2>Create Event</h2>
      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Event title" value={form.title} onChange={handleChange} />
        <br/><br/>
        <input name="location" placeholder="Location" value={form.location} onChange={handleChange} />
        <br/><br/>
        <input name="date" placeholder="Date" value={form.date} onChange={handleChange} />
        <br/><br/>
        <input name="capacity" placeholder="Capacity" value={form.capacity} onChange={handleChange} />
        <br/><br/>
        <button type="submit">Add Event</button>
      </form>

      <hr/>

      <h2>All Events</h2>
      {events.map(event => (
        <div key={event._id}>
          <h3>{event.title}</h3>
          <p>{event.location} — {event.date}</p>
        </div>
      ))}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
