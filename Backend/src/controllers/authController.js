// src/controllers/authController.js
import pkg from "../generated/prisma/index.js"; // importa o client Prisma gerado
const { PrismaClient } = pkg; // importa a classe PrismaClient
const prisma = new PrismaClient();
import dotenv from "dotenv";


import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
    const { email, password } = req.body;
    dotenv.config();

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: "Utilizador não encontrado" });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: "Password incorreta" });
        }
        // Criar Access Token e Refresh Token
        const accessToken = jwt.sign({ id: user.id, active: user.active, isAdmin: user.isAdmin, enterpriseId: user.enterpriseId , name: user.name}, process.env.ACCESS_SECRET, { expiresIn: "15m" });
        const refreshToken = jwt.sign({ id: user.id }, process.env.REFRESH_SECRET, { expiresIn: "7d" });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production", // apenas HTTPS em produção
            sameSite: "Strict", // proteção CSRF
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
        });

        res.json({ access: accessToken });
    } catch (error) {
        console.error("Erro no login:", error);
        res.status(500).json({ message: "Erro interno no login" });
    }
};

// ROTA DE REFRESH
export const refreshToken = async (req, res) => {
    const token = req.cookies.refreshToken; // pega o cookie HttpOnly
    if (!token) return res.status(401).json({ message: "Refresh token ausente" });

    try {
        const payload = jwt.verify(token, process.env.REFRESH_SECRET);
        const accessToken = jwt.sign({ id: payload.id }, process.env.ACCESS_SECRET, { expiresIn: "15m" });

        res.json({ access: accessToken });
    } catch (err) {
        res.status(401).json({ message: "Refresh token inválido" });
    }
};


export const TokenValidation = async (req, res) => {
    res.json({
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        isAdmin: req.user.isAdmin,
        name: req.user.name,
    });
};