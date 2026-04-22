export const getUser = () => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Invalid user in localStorage");
    return null;
  }
};

export const getRole = () => {
  const role = localStorage.getItem("role");
  return role ? role : null;
};