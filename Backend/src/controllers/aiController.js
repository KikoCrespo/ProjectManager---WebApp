import { askOllama } from "../services/ollamaService.js";

export const chatWithAI = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({
                error: "Message is required",
            });
        }

        const response = await askOllama(message);

        res.status(200).json({
            response,
        });

    } catch (error) {
        console.error("AI error:", error);

        res.status(500).json({
            error: "Error communicating with AI",
        });
    }
};