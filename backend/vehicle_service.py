from obd_reader import OBDReader


class VehicleService:

    def __init__(self):
        self.obd = OBDReader()

    def get_vehicle_data(self):

        # Try to connect to the OBD adapter
        if not self.obd.is_connected():
            connected = self.obd.connect()
        else:
            connected = True

        # Adapter is not connected
        if not connected:
            return {
                "connected": False,
                "source": "OBD-II",
                "message": "OBD adapter not connected",
                "telemetry": {
                    "speed": None,
                    "rpm": None,
                    "coolant_temperature": None,
                    "throttle_position": None,
                    "engine_load": None,
                    "control_module_voltage": None
                },
                "diagnostics": {
                    "dtcs": [],
                    "count": 0
                }
            }

        # Read actual OBD values
        speed = self.obd.get_speed()
        rpm = self.obd.get_rpm()
        coolant = self.obd.get_coolant_temperature()
        throttle = self.obd.get_throttle()
        engine_load = self.obd.get_engine_load()
        voltage = self.obd.get_control_voltage()

        # Read diagnostic trouble codes
        dtcs = self.obd.get_dtcs()

        return {
            "connected": True,
            "source": "OBD-II",

            "telemetry": {
                "speed": self._value(speed),
                "rpm": self._value(rpm),
                "coolant_temperature": self._value(coolant),
                "throttle_position": self._value(throttle),
                "engine_load": self._value(engine_load),
                "control_module_voltage": self._value(voltage)
            },

            "diagnostics": {
                "dtcs": dtcs,
                "count": len(dtcs)
            }
        }

    @staticmethod
    def _value(value):

        if value is None:
            return None

        try:
            return value.magnitude
        except AttributeError:
            return value