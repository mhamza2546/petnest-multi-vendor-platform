/**
 * Reusable API Service Module
 * Abstracts away the actual fetch/axios calls for better maintainability.
 */

// We assume VITE_API_BASE_URL is defined in the frontend .env (e.g., http://localhost:5000/api)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://backend-production-3026.up.railway.app/api';

/**
 * Generic FetchWrapper to handle JSON parsing, errors, and auth tokens cleanly
 */
async function fetchWrapper(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    // Auto-attach authorization token if available in local storage
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API Error: ${response.status}`);
    }

    return response.json();
}

/**
 * API Service for Products
 */
export const ProductService = {
    // Reusable API call function to fetch all products
    getAllProducts: async (filters = "") => {
        const query = typeof filters === 'string' ? filters : new URLSearchParams(filters).toString();
        return fetchWrapper(`/products${query ? `?${query}` : ''}`);
    },

    // 🌟 Specifically requested: Reusable API call to fetch product details based on ID
    getProductById: async (productId) => {
        if (!productId) throw new Error("Product ID is required.");
        return fetchWrapper(`/products/${productId}`);
    },

    getReviews: async (productId) => {
        return fetchWrapper(`/products/${productId}/reviews`);
    },

    addReview: async (productId, reviewData) => {
        return fetchWrapper(`/products/${productId}/reviews`, {
            method: 'POST',
            body: JSON.stringify(reviewData)
        });
    },

    getRecommendations: async () => {
        return fetchWrapper('/products/recommendations');
    }
};

/**
 * API Service for Pets
 */
export const PetService = {
    getAllPets: async (filters = "") => {
        const query = typeof filters === 'string' ? filters : new URLSearchParams(filters).toString();
        return fetchWrapper(`/pets${query ? `?${query}` : ''}`);
    },
    getPetById: async (petId) => {
        return fetchWrapper(`/pets/${petId}`);
    }
};

/**
 * API Service for Notifications
 */
export const NotificationService = {
    getNotifications: async () => {
        return fetchWrapper('/notifications');
    },
    markAsRead: async () => {
        return fetchWrapper('/notifications/read', {
            method: 'PUT'
        });
    }
};

/**
 * API Service for Authentication
 */
export const AuthService = {
    login: async (email, password) => {
        return fetchWrapper('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },
    register: async (userData) => {
        return fetchWrapper('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },
    verifyOTP: async (email, otp) => {
        return fetchWrapper('/auth/verify-otp', {
            method: 'POST',
            body: JSON.stringify({ email, otp })
        });
    },
    forgotPassword: async (email) => {
        return fetchWrapper('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
    },
    resetPassword: async (email, otp, newPassword) => {
        return fetchWrapper('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, otp, newPassword })
        });
    },
    getMe: async () => {
        return fetchWrapper('/auth/me');
    },
    updateProfile: async (profileData) => {
        return fetchWrapper('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },
    changePassword: async (passwordData) => {
        return fetchWrapper('/auth/change-password', {
            method: 'PUT',
            body: JSON.stringify(passwordData)
        });
    },
    deleteAccount: async () => {
        return fetchWrapper('/auth/delete-account', {
            method: 'DELETE'
        });
    }
};

/**
 * API Service for Wishlist
 */
export const WishlistService = {
    getWishlist: async () => {
        return fetchWrapper('/wishlist');
    },
    addToWishlist: async (data) => {
        return fetchWrapper('/wishlist', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    removeFromWishlist: async (id) => {
        return fetchWrapper(`/wishlist/${id}`, {
            method: 'DELETE'
        });
    },
    checkStatus: async (params) => {
        const query = new URLSearchParams(params).toString();
        return fetchWrapper(`/wishlist/check?${query}`);
    }
};

/**
 * API Service for Vendor Dashboard
 */
export const VendorService = {
    getDashboardStats: async () => {
        return fetchWrapper('/vendor/dashboard');
    },
    // Products owned by this vendor
    getProducts: async () => {
        return fetchWrapper('/vendor/products');
    },
    createProduct: async (productData) => {
        return fetchWrapper('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    },
    updateProduct: async (id, productData) => {
        return fetchWrapper(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    },
    deleteProduct: async (id) => {
        return fetchWrapper(`/products/${id}`, { method: 'DELETE' });
    },
    // Pets owned by this vendor
    getPets: async () => {
        return fetchWrapper('/vendor/pets');
    },
    createPet: async (petData) => {
        return fetchWrapper('/pets', {
            method: 'POST',
            body: JSON.stringify(petData)
        });
    },
    updatePet: async (id, petData) => {
        return fetchWrapper(`/pets/${id}`, {
            method: 'PUT',
            body: JSON.stringify(petData)
        });
    },
    deletePet: async (id) => {
        return fetchWrapper(`/pets/${id}`, { method: 'DELETE' });
    },
    // Adoption requests for vendor's pets
    getAdoptionRequests: async () => {
        return fetchWrapper('/adoption-requests/vendor');
    },
    updateAdoptionRequest: async (id, status) => {
        return fetchWrapper(`/adoption-requests/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },
    // Orders for this vendor
    getOrders: async () => {
        return fetchWrapper('/vendor/orders');
    },
    updateOrderStatus: async (id, status) => {
        return fetchWrapper(`/vendor/orders/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }
};

/**
 * API Service for Admin Dashboard
 */
export const AdminService = {
    getDashboardStats: async () => fetchWrapper('/admin/dashboard'),
    getAllUsers: async () => fetchWrapper('/admin/users'),
    getAllVendors: async () => fetchWrapper('/admin/vendors'),
    getPendingVendors: async () => fetchWrapper('/admin/vendors/pending'),
    approveVendor: async (id) => fetchWrapper(`/admin/vendors/${id}/approve`, { method: 'PUT' }),
    rejectVendor: async (id) => fetchWrapper(`/admin/vendors/${id}/reject`, { method: 'PUT' }),
    deleteUser: async (id) => fetchWrapper(`/admin/users/${id}`, { method: 'DELETE' }),
    getAllOrders: async () => fetchWrapper('/admin/orders'),
    updateOrderStatus: async (id, status) => fetchWrapper(`/admin/orders/${id}/status`, {
        method: 'PUT', body: JSON.stringify({ status })
    }),
    getAllProducts: async () => fetchWrapper('/admin/products'),
    deleteProduct: async (id) => fetchWrapper(`/admin/products/${id}`, { method: 'DELETE' }),
    getAllAdoptions: async () => fetchWrapper('/admin/adoptions'),
};

/**
 * API Service for Adoptions (Customer-facing)
 */
export const AdoptionService = {
    submitRequest: async (petId, reason) => {
        return fetchWrapper('/adoption-requests', {
            method: 'POST',
            body: JSON.stringify({ pet_id: petId, reason })
        });
    },
    getRequests: async () => {
        return fetchWrapper('/adoption-requests/my');
    }
};

/**
 * API Service for Orders (Customer-facing)
 */
export const OrderService = {
    createOrder: async (orderData) => {
        return fetchWrapper('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    },
    getOrders: async () => {
        return fetchWrapper('/orders');
    }
};

/**
 * API Service for Blogs (Pet Care Tips)
 */
export const BlogService = {
    getAllBlogs: async () => {
        return fetchWrapper('/blogs');
    },
    getBlogById: async (id) => {
        return fetchWrapper(`/blogs/${id}`);
    }
};

/**
 * API Service for Appointments
 */
export const AppointmentService = {
    bookAppointment: async (appointmentData) => {
        return fetchWrapper('/appointments', {
            method: 'POST',
            body: JSON.stringify(appointmentData)
        });
    },
    getAppointments: async () => {
        return fetchWrapper('/appointments');
    },
    updateAppointmentStatus: async (id, status) => {
        return fetchWrapper(`/appointments/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },
    getMyAppointments: async () => {
        return fetchWrapper('/appointments/my');
    }
};

/**
 * API Service for Medications
 */
export const MedicationService = {
    getMedications: async () => {
        return fetchWrapper('/medications');
    },
    addMedication: async (data) => {
        return fetchWrapper('/medications', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    updateStatus: async (id, status) => {
        return fetchWrapper(`/medications/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },
    deleteMedication: async (id) => {
        return fetchWrapper(`/medications/${id}`, {
            method: 'DELETE'
        });
    }
};
