import obd
import threading


class OBDReader:
    def __init__(self):
        self.connection = None
        self.lock = threading.Lock()

    def connect(self):
        try:
            print("Attempting OBD connection...")

            self.connection = obd.OBD(
                fast=False,
                timeout=5
            )

            if self.connection.is_connected():
                print("OBD adapter connected.")
                return True

            print("OBD adapter not connected.")
            return False

        except Exception as e:
            print(f"OBD connection error: {e}")
            self.connection = None
            return False

    def disconnect(self):
        if self.connection:
            try:
                self.connection.close()
            except Exception:
                pass

        self.connection = None

    def is_connected(self):
        return (
            self.connection is not None
            and self.connection.is_connected()
        )

    def read(self, command):
        if not self.is_connected():
            return None

        try:
            with self.lock:
                response = self.connection.query(command)

            if response.is_null():
                return None

            return response.value

        except Exception as e:
            print(f"OBD read error: {e}")
            return None

    def get_speed(self):
        return self.read(obd.commands.SPEED)

    def get_rpm(self):
        return self.read(obd.commands.RPM)

    def get_coolant_temperature(self):
        return self.read(obd.commands.COOLANT_TEMP)

    def get_throttle(self):
        return self.read(obd.commands.THROTTLE_POS)

    def get_engine_load(self):
        return self.read(obd.commands.ENGINE_LOAD)

    def get_control_voltage(self):
        return self.read(obd.commands.CONTROL_MODULE_VOLTAGE)

    def get_dtcs(self):
        if not self.is_connected():
            return []

        try:
            response = self.connection.query(obd.commands.GET_DTC)

            if response.is_null():
                return []

            return [
                {
                    "code": code,
                    "description": description
                }
                for code, description in response.value
            ]

        except Exception as e:
            print(f"DTC read error: {e}")
            return []