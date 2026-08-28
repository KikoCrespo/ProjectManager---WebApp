// src/Composables/useUser.js
import { ref } from "vue";
import { jwtDecode } from "jwt-decode";

export function useUser() {
    const user = ref(null);

    function loadUserFromToken() {
        const token = sessionStorage.getItem("access");
        if (!token) return;

        try {
            const decoded = jwtDecode(token); // 🔹 aqui usa jwtDecode
            user.value = decoded;
        } catch (err) {
            console.error("Erro ao decodificar token:", err);
            user.value = null;
        }
    }

    loadUserFromToken();

    return { user };
}
