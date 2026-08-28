// src/composables/useAuthGuard.js
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import api from "@/Interceptor/AxiosInterceptor.js";

export function useAuthGuard() {
    const router = useRouter();
    const checking = ref(true);

    onMounted(async () => {
        const access = sessionStorage.getItem("access");

        // se não existir token → redireciona
        if (!access) {
            router.push({ name: "Login" });
            checking.value = false;
            return;
        }

        try {
            // tenta validar token no backend
            await api.get("/auth/me");
            checking.value = false;
        } catch (err) {
            if (err.response?.status === 401) {
                try {

                    await api.get("/auth/me");
                } catch {
                    sessionStorage.clear();
                    router.push({ name: "LoginPage" });
                }
            } else {
                console.error("Erro ao validar token:", err);
                sessionStorage.clear();
                router.push({ name: "LoginPage" });
            }
        } finally {
            checking.value = false;
        }
    });

    return { checking };
}
