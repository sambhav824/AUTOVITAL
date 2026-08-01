import { useState } from "react";
import { auth } from "../firebase/firebase";
import { db } from "../firebase/firebase";
import { doc, setDoc } from "firebase/firestore";

export default function VehicleSelection() {
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");

  const saveVehicle = async () => {
    if (!brand || !model || !year) {
      alert("Please fill all fields");
      return;
    }

    await setDoc(doc(db, "vehicles", auth.currentUser.uid), {
      brand,
      model,
      year,
      owner: auth.currentUser.email,
    });

    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="bg-slate-800 p-8 rounded-xl w-96">

        <h2 className="text-2xl text-white mb-6">
          Select Your Vehicle
        </h2>

        <input
          placeholder="Brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full p-3 mb-4 rounded bg-slate-700 text-white"
        />

        <input
          placeholder="Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full p-3 mb-4 rounded bg-slate-700 text-white"
        />

        <input
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-full p-3 mb-6 rounded bg-slate-700 text-white"
        />

        <button
          onClick={saveVehicle}
          className="w-full bg-cyan-600 py-3 rounded text-white"
        >
          Save Vehicle
        </button>

      </div>
    </div>
  );
}