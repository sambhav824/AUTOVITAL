import { useState } from "react";
import { auth, db } from "../firebase/firebase";
import { doc, setDoc } from "firebase/firestore";

export default function ChooseVehicle({ onComplete }) {
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [fuel, setFuel] = useState("");

  const saveVehicle = async () => {
    if (!brand || !model || !year || !fuel) {
      alert("Please fill all fields.");
      return;
    }

    try {
      await setDoc(doc(db, "vehicles", auth.currentUser.uid), {
        brand,
        model,
        year,
        fuel,
        owner: auth.currentUser.email,
      });

      alert("Vehicle Saved Successfully!");

      onComplete();
    }
    catch (error) {
  console.error(error);
  alert(error.message);
}
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">

      <div className="bg-slate-800 p-8 rounded-xl w-[420px]">

        <h1 className="text-3xl font-bold text-white mb-6">
          Select Your Vehicle
        </h1>

        <select
          className="w-full p-3 rounded mb-4"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="">Select Brand</option>
          <option>Hyundai</option>
          <option>Honda</option>
          <option>Tata</option>
          <option>Mahindra</option>
          <option>Toyota</option>
          <option>Suzuki</option>
          <option>Kia</option>
          <option>BMW</option>
          <option>Audi</option>
          <option>Mercedes</option>
        </select>

        <input
          className="w-full p-3 rounded mb-4"
          placeholder="Vehicle Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        />

        <input
          className="w-full p-3 rounded mb-4"
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />

        <select
          className="w-full p-3 rounded mb-6"
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
        >
          <option value="">Fuel Type</option>
          <option>Petrol</option>
          <option>Diesel</option>
          <option>Electric</option>
          <option>Hybrid</option>
        </select>

        <button
          onClick={saveVehicle}
          className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-3 rounded-lg"
        >
          Continue
        </button>

      </div>

    </div>
  );
}