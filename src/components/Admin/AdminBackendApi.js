
import axios from "axios";


const localApi=axios.create({
    url:"http://localhost:8080",
     headers: {
        "Content-Type": "application/json"
    }
});

const adminApi = axios.create({
    baseURL: "https://webdevelopment-backend-production-ebe5cc0a.up.railway.app",
    headers: {
        "Content-Type": "application/json"
    }

});

// Request intercepto
adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});



export const getMyProfile = async () => {
    try {
        const response = await adminApi.get("/auth/me");
        return response.data;

    } catch (error) {
        console.error("Get Profile Error:", error.response?.data || error.message);
        throw error;
    }
};

export const updateMyProfile = async (profileData) => {
    try {
        const response = await adminApi.put("/auth/me", profileData);
        return response.data;
    } catch (error) {
        console.error("Update Profile Error:", error.response?.data || error.message);
        throw error;
    }}


export const getOrderDetails = async (orderNumber) => {
  try {
    const response = await adminApi.get(
      `/api/orders/${"AP-2026-70289307"}`
    );
    console.log("Order Details Response:", response.data);

    return response.data;

  } catch (error) {
    console.error(
      "Failed to fetch order details:",
      error.response?.data || error.message
    );

    throw error;
  }
};



// Reusable error logger
const logApiError = (error, functionName, payload = null) => {
    console.error(`❌ ${functionName} FAILED`);
    console.error("FAILED URL:", error.config?.url);
    console.error("METHOD:", error.config?.method?.toUpperCase());
    console.error("STATUS:", error.response?.status);
    console.error("BACKEND RESPONSE:", error.response?.data);
    
    if (payload !== null) {
        console.error("SUBMITTED PAYLOAD:", payload);
    }

    console.error("ERROR:", error.message);
};

// Response interceptor
let isLoggingOut = false;

adminApi.interceptors.response.use(
    (response) => response,

    (error) => {
        if (error.response?.status === 401 && !isLoggingOut) {
            isLoggingOut = true;

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.dispatchEvent(new Event("authChange"));

            window.location.href = "/signin";
        }

        return Promise.reject(error);
    }
);


// 1. Get profile change requests
export const getProfileChangeRequests = async () => {
    try {
        const response = await adminApi.get(
            "/admin/users/profile-change-requests"
        );

        return response.data;

    } catch (error) {
        logApiError(error, "GET PROFILE CHANGE REQUESTS");
        throw error;
    }
};


// 2. Submit profile change request
export const req = async (field, newValue) => {
    try {
        const payload = { field, newValue };

        const response = await adminApi.post(
            "/profile/change-requests",
            payload
        );

        return response.data;

    } catch (error) {
        logApiError(error, "SUBMIT PROFILE CHANGE REQUEST", {
            field,
            newValue: field === "PASSWORD" ? "[REDACTED]" : newValue
        });
        throw error;
    }
};


// 3. Reject profile request
export const rejectProfileRequest = async (requestId, remark) => {
    try {
        const payload = { remark };

        const response = await adminApi.put(
            `/admin/users/${requestId}/reject`,
            payload
        );

        return response.data;

    } catch (error) {
        logApiError(error, "REJECT PROFILE REQUEST", {
            requestId,
            remark
        });
        throw error;
    }
};


// 4. Approve profile request
export const approveProfileRequest = async (requestId) => {
    try {
        const response = await adminApi.put(
            `/admin/users/${requestId}/approve`
        );

        return response.data;

    } catch (error) {
        logApiError(error, "APPROVE PROFILE REQUEST", { requestId });
        throw error;
    }
};


// 5. Fetch all users with statistics
export const fetchAllUsersWithStatistics = async () => {
    try {
        const response = await adminApi.get("/admin/users/all/users");

        return response.data;

    } catch (error) {
        logApiError(error, "FETCH ALL USERS WITH STATISTICS");
        throw error;
    }
};


// 6. Create service
export const createService = async (serviceData) => {
    try {
        const response = await adminApi.post(
            "/admin/services",
            serviceData
        );

        return response.data;

    } catch (error) {
        logApiError(error, "CREATE SERVICE", serviceData);
        throw error;
    }
};


// 7. Update package
export const updatePackage = async (id, packageData) => {
    try {
        console.log("Updating package ID:", id);
        console.log("Submitted package data:", packageData);

        const response = await adminApi.put(
            `/admin/services/${id}`,
            packageData
        );

        return response.data;

    } catch (error) {
        logApiError(error, "UPDATE PACKAGE", {
            id,
            ...packageData
        });
        throw error;
    }
};


// 8. Fetch all services
export const fetchAllServices = async () => {
    try {
        const response = await adminApi.get("/admin/services");

        return response.data.data;

    } catch (error) {
        logApiError(error, "FETCH ALL SERVICES");
        throw error;
    }
};


// 9. Delete service
export const deleteService = async (id) => {
    try {
        const response = await adminApi.delete(
            `/admin/services/${id}`
        );

        return response.data;

    } catch (error) {
        logApiError(error, "DELETE SERVICE", { id });
        throw error;
    }
};


// 10. Deactivate service
export const deactivateService = async (id) => {
    try {
        const response = await adminApi.patch(
            `/admin/services/${id}/deactivate`
        );

        return response.data;

    } catch (error) {
        logApiError(error, "DEACTIVATE SERVICE", { id });
        throw error;
    }
};


// 11. Activate service
export const activateService = async (id) => {
    try {
        const response = await adminApi.patch(
            `/admin/services/${id}/activate`
        );

        return response.data;

    } catch (error) {
        logApiError(error, "ACTIVATE SERVICE", { id });
        throw error;
    }
};


// 12. Block user
export const handleBlockUser = async (userId) => {
    try {
        const response = await adminApi.patch(
            `/admin/users/${userId}/block`
        );

        console.log("User blocked successfully:", response.data);

        return response.data;

    } catch (error) {
        logApiError(error, "BLOCK USER", { userId });
        throw error;
    }
};


// 13. Unblock user
export const handleUnBlockUser = async (userId) => {
    try {
        const response = await adminApi.patch(
            `/admin/users/${userId}/activate`
        );

        console.log("User unblocked successfully:", response.data);

        return response.data;

    } catch (error) {
        logApiError(error, "UNBLOCK USER", { userId });
        throw error;
    }
};


// 14. Fetch user by ID
export const fetchUserById = async (userId) => {
    try {
        const response = await adminApi.get(
            `/admin/users/${userId}`
        );

        return response.data;

    } catch (error) {
        logApiError(error, "FETCH USER BY ID", { userId });
        throw error;
    }
};


// 15. Fetch user orders
export const fetchUserOrders = async (userId) => {
    try {
        const response = await adminApi.get(
            `/api/orders/user/${userId}`
        );

        return response.data;

    } catch (error) {
        logApiError(error, "FETCH USER ORDERS", { userId });
        throw error;
    }
};


// 16. Fetch dashboard data
export const fetchDashboardData = async () => {
    try {
        const [
            packageResponse,
            orderResponse,
            userResponse
        ] = await Promise.all([
            adminApi.get("/admin/services"),
            adminApi.get("/admin/users/orders"),
            adminApi.get("/admin/users")
        ]);

        const packages = packageResponse.data.data;
        const userOrders = orderResponse.data.data;
        const users = userResponse.data.data;

        const paidOrders = userOrders.filter(
            order => order.status === "SUCCESS"
        );

        const totalRevenue = paidOrders.reduce(
            (total, order) => total + Number(order.totalAmount || 0),
            0
        );

        const activeUsers = users.filter(
            user => user.isActive === "ACTIVE"
        );

        return {
            totalPackages: packages.length,
            totalOrders: userOrders.length,
            totalRevenue,
            totalUser: users.length,
            users,
            activeUser: activeUsers.length,
            userOrders
        };

    } catch (error) {
        logApiError(error, "FETCH DASHBOARD DATA");
        throw error;
    }
};
