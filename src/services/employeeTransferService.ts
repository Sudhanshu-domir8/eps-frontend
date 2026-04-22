import API from "./api";

/* =========================
   🔄 TRANSFER EMPLOYEE
========================= */
export const transferEmployee = async (id: number, data: any) => {
  console.log("🚀 API CALL → transferEmployee");
  console.log("➡️ Employee ID:", id);
  console.log("➡️ Payload:", data);

  if (!id) {
    console.warn("⚠️ Invalid employee ID");
    return null;
  }

  try {
    const res = await API.post(
      `/api/admin/employees/${id}/transfer`,
      data
    );

    console.log("✅ RESPONSE → transferEmployee");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → transferEmployee");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

/* =========================
   ✅ APPROVE TRANSFER
========================= */
export const approveTransfer = async (id: number) => {
  console.log("🚀 API CALL → approveTransfer");
  console.log("➡️ Approval ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid approval ID");
    return null;
  }

  try {
    const res = await API.patch(
      `/api/admin/employees/approvals/${id}/approve`
    );

    console.log("✅ RESPONSE → approveTransfer");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → approveTransfer");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

/* =========================
   ❌ REJECT TRANSFER
========================= */
export const rejectTransfer = async (id: number) => {
  console.log("🚀 API CALL → rejectTransfer");
  console.log("➡️ Approval ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid approval ID");
    return null;
  }

  try {
    const res = await API.patch(
      `/api/admin/employees/approvals/${id}/reject`
    );

    console.log("✅ RESPONSE → rejectTransfer");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → rejectTransfer");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};