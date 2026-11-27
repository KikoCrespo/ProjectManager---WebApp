import pkg from "../generated/prisma/index.js"; // importa o client Prisma gerado
const { PrismaClient } = pkg; // importa a classe PrismaClient
const prisma = new PrismaClient();
import bcrypt from "bcrypt";



// Lista de todos os utiliuzadores

export const getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            where: { active: true },
        });
        res.json(users);
        console.log("Utilizadores encontrados com sucesso: ", users);
    } catch (error) {
        console.error("Erro ao  encontrar utilizadores:", error);
        res.status(500).json({ error: "Erro ao encontrar utilizadores" });
    }
};


// criar utilizador

export const createUser = async (req, res) => {
    const { name, email, password, enterpriseId, isAdmin } = req.body;

    try {
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Todos os campos são obrigatórios" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const createdAt = new Date();
        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword, createdAt, enterpriseId, isAdmin },
        });
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({
            message: "Erro ao criar utilizador"
            , error: error.message
        });
    }
};


// remover utilizador 

export const removeUser = async (req, res) => {
    const { id } = req.params;

    try {
        const authUser = req.user;
        console.log("Utilizador autenticado:", authUser.isAdmin);

        if (!authUser.isAdmin) {
            return res
                .status(403)
                .json({ message: "Acesso negado: apenas administradores podem remover utilizadores." });
        }

        const userToDelete = await prisma.user.findUnique({
            where: { id: parseInt(id) },
        });

        if (!userToDelete) {
            return res.status(404).json({ message: "Utilizador não encontrado." });
        }

        if (userToDelete.enterpriseId !== authUser.enterpriseId) {
            return res.status(403).json({
                message: "Acesso negado: não pertence à mesma empresa.",
            });
        }

        const deletedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { active: false },
        });

        res.json({
            message: "Utilizador removido com sucesso.",
            deletedUser,
        });
    } catch (error) {
        console.error("Erro ao remover utilizador:", error);
        res.status(500).json({ message: "Erro ao remover utilizador", error: error.message });
    }
};



// editar utilizador

export const editUser = async (req, res) => {
    const { id } = req.params;
    const { name, email, password } = req.body;

    if (!name && !email && !password) {
        return res.status(400).json({ message: "Pelo menos um campo deve ser fornecido para atualização." });
    }
    
    try {
        const authUser = req.user;

        if (!authUser.isAdmin && authUser.id.toString() !== id) {
            return res
                .status(403)
                .json({ message: "Acesso negado: apenas administradores podem editar utilizadores." });
        }

        const userToEdit = await prisma.user.findUnique({
            where: { id: parseInt(id) },
        });

        if (!userToEdit) {
            return res.status(404).json({ message: "Utilizador não encontrado." });
        }

        if (userToEdit.enterpriseId !== authUser.enterpriseId) {
            return res.status(403).json({
                message: "Acesso negado: não pertence à mesma empresa.",
            });
        }


        const updatedData = {
            name: name || userToEdit.name,
            email: email || userToEdit.email,
        };

        if (password) {
            updatedData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: updatedData,
        });

        res.json({
            message: "Utilizador editado com sucesso.",
            updatedUser,
        });
    } catch (error) {
        console.error("Erro ao editar utilizador:", error);
        res.status(500).json({ message: "Erro ao editar utilizador", error: error.message });
    }
};  

export const listUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (error) {
        console.error("Erro ao listar utilizadores:", error);
        res.status(500).json({ error: "Erro ao listar utilizadores" });
    }
};

export const listDetailsUser = async (req, res) => {
    const userId = parseInt(req.params.id);
    console.log("ID do utilizador recebido:", userId);
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                active: true,
                isAdmin: true,
                enterprise: true,
                projects: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        status: true,
                        startDate: true,
                        endDate: true,
                    },
                },
                projectsOwned: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        status: true,
                        startDate: true,
                        endDate: true,
                    },
                },
            },
        });

        if (!user) {
            return res.status(404).json({ message: "Utilizador não encontrado" });
        }

        const allProjects = new Map(
            [...user.projects, ...user.projectsOwned].map((project) => [project.id, project])
        );

        res.status(200).json({
            ...user,
            projects: [...allProjects.values()],
        });
    } catch (error) {
        res.status(500).json({
            message: "Erro ao obter detalhes do utilizador",    
        error: error.message
        });
    }
};  
