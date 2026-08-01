import { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { auth, db } from "../firebase/firebase";
import { doc, updateDoc } from "firebase/firestore";

export default function EditVehicleModal({
  isOpen,
  onClose,
  vehicleInfo,
  onSave,
}) {
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [fuel, setFuel] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (vehicleInfo) {
      setBrand(vehicleInfo.brand || "");
      setModel(vehicleInfo.model || "");
      setYear(vehicleInfo.year || "");
      setFuel(vehicleInfo.fuel || "");
    }
  }, [vehicleInfo]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!brand || !model || !year || !fuel) {
      alert("Please fill all fields.");
      return;
    }

    try {
      setLoading(true);

      await updateDoc(doc(db, "vehicles", auth.currentUser.uid), {
        brand,
        model,
        year,
        fuel,
      });

      alert("Vehicle updated successfully!");

      onSave({
        brand,
        model,
        year,
        fuel,
      });

      onClose();
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">

      <div className="w-full max-w-lg rounded-2xl bg-slate-900 p-8 shadow-2xl">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">
            Edit Vehicle
          </h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-800"
          >
            <X className="text-white" />
          </button>
        </div>

        <select
          className="mb-4 w-full rounded-lg bg-slate-800 p-3 text-white"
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
          className="mb-4 w-full rounded-lg bg-slate-800 p-3 text-white"
          placeholder="Vehicle Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        />

        <input
          className="mb-4 w-full rounded-lg bg-slate-800 p-3 text-white"
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />

        <select
          className="mb-6 w-full rounded-lg bg-slate-800 p-3 text-white"
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
        >
          <option value="">Fuel Type</option>
          <option>Petrol</option>
          <option>Diesel</option>
          <option>Electric</option>
          <option>Hybrid</option>
        </select>

        <div className="flex justify-end gap-3">

          <button
            onClick={onClose}
            className="rounded-lg bg-slate-700 px-5 py-3 text-white hover:bg-slate-600"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-white hover:bg-cyan-700 disabled:opacity-50"
          >
            <Save size={18} />
            {loading ? "Saving..." : "Save Changes"}
          </button>

        </div>

      </div>

    </div>
  );
}