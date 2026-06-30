import { createRoot } from "react-dom/client";
import App from "./app.jsx";
import Interface from "./interface.jsx"

const root = document.getElementById("root");
const p2= document.getElementById("p2")
createRoot(root).render(<App />);
createRoot(p2).render(<Interface />);
