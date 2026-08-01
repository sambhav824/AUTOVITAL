import { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";

export default function Profile() {
  const [vehicle, setVehicle] = useState({});

  useEffect(() => {
    const loadVehicle = async () => {
      if (!auth.currentUser) return;

      const snap = await getDoc(
        doc(db, "vehicles", auth.currentUser.uid)
      );

      if (snap.exists()) {
        setVehicle(snap.data());
      }
    };

    loadVehicle();
  }, []);

  return (
    <div className="max-w-3xl mx-auto">

      <div className="bg-slate-800 rounded-2xl p-8 shadow-xl">

        <div className="flex flex-col items-center">

          <img
            src={
              auth.currentUser?.photoURL ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                auth.currentUser?.displayName ||
                  auth.currentUser?.email ||
                  "User"
              )}`
            }
            className="w-28 h-28 rounded-full border-4 border-cyan-500"
            alt="profile"
          />

          <h2 className="text-3xl font-bold text-white mt-4">
            {auth.currentUser?.displayName || "Vehicle Owner"}
          </h2>

          <p className="text-slate-400">
            {auth.currentUser?.email}
          </p>

        </div>

        <div className="mt-10">

          <h3 className="text-xl font-semibold text-cyan-400 mb-4">
            Vehicle Information
          </h3>

          <div className="grid grid-cols-2 gap-4">

            <Info title="Brand" value={vehicle.brand} />
            <Info title="Model" value={vehicle.model} />
            <Info title="Year" value={vehicle.year} />
            <Info title="Fuel" value={vehicle.fuel} />

          </div>

        </div>

        <button
          onClick={() => signOut(auth)}
          className="mt-8 bg-red-600 hover:bg-red-700 px-6 py-3 rounded-xl text-white"
        >
          Logout
        </button>

      </div>

    </div>
  );
}

function Info({ title, value }) {
  return (
    <div className="bg-slate-700 rounded-xl p-4">
      <p className="text-slate-400 text-sm">{title}</p>
      <p className="text-white text-lg font-semibold">
        {value || "-"}
      </p>
    </div>
  );
}