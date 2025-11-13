import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { db, auth, login, logout } from "./firebase";
import {
  onAuthStateChanged
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  arrayUnion
} from "firebase/firestore";

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png",
});

// Handles map click for adding markers
function AddMarker({ onAdd }) {
  useMapEvents({
    click(e) {
      onAdd(e.latlng);
    },
  });
  return null;
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({
    title: "",
    type: "",
    date: "",
    description: "",
  });
  const [user, setUser] = useState(null);

  // Watch login state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // Fetch projects on mount
  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await getDocs(collection(db, "projects"));
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setProjects(data);
    };

    fetchData();
  }, []);

  // Add new project when clicking map
  const handleAdd = async (latlng) => {
    if (!user) {
      alert("Please sign in before adding a project.");
      return;
    }
    if (!newProject.title || !newProject.type) {
      alert("Please fill out the title and type fields first.");
      return;
    }

    const docRef = await addDoc(collection(db, "projects"), {
      ...newProject,
      lat: latlng.lat,
      lng: latlng.lng,
      participants: [
        {
          name: user.displayName,
          uid: user.uid,
        },
      ],
      createdAt: new Date().toISOString(),
    });

    setProjects([...projects, { id: docRef.id, ...newProject, ...latlng, participants: [{ name: user.displayName, uid: user.uid }] }]);
    setNewProject({ title: "", type: "", date: "", description: "" });
  };

  // Join or inquire about an existing project
  const handleJoin = async (projectId) => {
    if (!user) {
      alert("Please sign in first!");
      return;
    }

    const projectRef = doc(db, "projects", projectId);
    await updateDoc(projectRef, {
      participants: arrayUnion({
        name: user.displayName,
        uid: user.uid,
      }),
    });

    alert("You’ve joined this project!");

    // Refresh projects
    const snapshot = await getDocs(collection(db, "projects"));
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setProjects(data);
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* MAP SECTION */}
      <div style={{ flex: 3 }}>
        <MapContainer
          center={[52.1332, -106.6700]}
          zoom={12}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <AddMarker onAdd={handleAdd} />
          {projects.map((p) => (
            <Marker key={p.id} position={[p.lat, p.lng]}>
              <Popup>
                <strong>{p.title}</strong><br />
                Type: {p.type}<br />
                Date: {p.date}<br />
                {p.description && <><em>{p.description}</em><br /></>}
                <small>👤 Posted by: {p.participants?.[0]?.name || "Unknown"}</small>
                <br /><br />
                {user && (
                  <button
                    onClick={() => handleJoin(p.id)}
                    style={{
                      background: "#4CAF50",
                      border: "none",
                      padding: "5px 10px",
                      color: "white",
                      borderRadius: "5px",
                      cursor: "pointer"
                    }}
                  >
                    Join / Inquire
                  </button>
                )}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* SIDEBAR SECTION */}
      <div
        style={{
          flex: 1,
          background: "#222",
          color: "white",
          padding: "1.5rem",
          overflowY: "auto",
        }}
      >
        <h2>Friendly Spillover</h2>

        {user ? (
          <div style={{ marginBottom: "1rem" }}>
            <p>👋 Signed in as <strong>{user.displayName}</strong></p>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <button onClick={login}>Sign in with Google</button>
        )}

        <p style={{ marginTop: "1rem" }}>Click on the map to add a project.</p>

        <input
          placeholder="Title (e.g. Gravel delivery)"
          value={newProject.title}
          onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
          style={{ width: "100%", marginBottom: "0.5rem", padding: "0.3rem" }}
        />

        <input
          placeholder="Type (e.g. Landscaping, Delivery)"
          value={newProject.type}
          onChange={(e) => setNewProject({ ...newProject, type: e.target.value })}
          style={{ width: "100%", marginBottom: "0.5rem", padding: "0.3rem" }}
        />

        <input
          type="date"
          value={newProject.date}
          onChange={(e) => setNewProject({ ...newProject, date: e.target.value })}
          style={{ width: "100%", marginBottom: "0.5rem", padding: "0.3rem" }}
        />

        <textarea
          placeholder="Description (optional)"
          value={newProject.description}
          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
          style={{
            width: "100%",
            marginBottom: "0.5rem",
            padding: "0.3rem",
            height: "80px",
            resize: "none",
          }}
        />

        <p style={{ fontSize: "0.9rem", opacity: 0.8 }}>
          🗺 After filling this out, click on the map to place your project marker.
        </p>
      </div>
    </div>
  );
}
