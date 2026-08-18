from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from vehicle_service import VehicleService


app = FastAPI(
    title="AUTOVITAL AI Vehicle Health API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


vehicle_service = VehicleService()


@app.get("/")
def root():
    return {
        "status": "AI Engine API operational",
        "project": "AUTOVITAL",
        "obd_ready": True
    }


@app.get("/vehicle")
def get_vehicle():
    return vehicle_service.get_vehicle_data()


@app.get("/vehicle/connection")
def vehicle_connection():
    return {
        "connected": vehicle_service.obd.is_connected(),
        "source": "OBD-II"
    }


@app.get("/vehicle/diagnostics")
def vehicle_diagnostics():
    data = vehicle_service.get_vehicle_data()

    return data["diagnostics"]