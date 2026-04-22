import API from "./api";

// 🟢 CHECK-IN
export const checkIn = async () => {
  console.log("🚀 API CALL → checkIn");

  try {
    const res = await API.post("/api/attendance/check-in");

    console.log("✅ RESPONSE → checkIn");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → checkIn");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

// 🔴 CHECK-OUT
export const checkOut = async () => {
  console.log("🚀 API CALL → checkOut");

  try {
    const res = await API.post("/api/attendance/check-out");

    console.log("✅ RESPONSE → checkOut");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → checkOut");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

// 📤 MARK ATTENDANCE (HR)
export const markAttendance = async (data: any) => {
  console.log("🚀 API CALL → markAttendance");
  console.log("➡️ Payload:", data);

  try {
    const res = await API.post("/api/hr/attendance/mark", data);

    console.log("✅ RESPONSE → markAttendance");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → markAttendance");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

// 📥 GET ATTENDANCE (HR)
export const getAttendance = async () => {
  console.log("🚀 API CALL → getAttendance");

  try {
    const res = await API.get("/api/hr/attendance");

    console.log("✅ RESPONSE → getAttendance");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → getAttendance");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};