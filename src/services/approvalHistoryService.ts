import API from "./api";

export const getApprovalHistory = async (id: number) => {
  console.log("🚀 API CALL → getApprovalHistory");
  console.log("➡️ Approval ID:", id);

  try {
    const res = await API.get(`/api/admin/approvals/${id}/history`);

    console.log("✅ RESPONSE → getApprovalHistory");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → getApprovalHistory");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};