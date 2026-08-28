import pkg from "../generated/prisma/index.js"; // importa o client Prisma gerado
const { PrismaClient } = pkg; // importa a classe PrismaClient
const prisma = new PrismaClient();


const createProject = async (req, res) => {
    const { name, description, startDate, endDate, location } = req.body;
    const enterpriseId = req.user.enterpriseId;
    const ownerId = req.user.id;
    const client = req.body.client;

    try {
        if (!name || !enterpriseId) {
            return res.status(400).json({ message: "Prencha os campos obrigatórios" });
        }

        const createdAt = new Date();


        const project = await prisma.project.create({
            data: {
                name,
                description,
                location,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                createdAt,
                enterprise: {
                    connect: { id: enterpriseId },
                },
                owner: {
                    connect: { id: ownerId },
                },
                client: {
                    connect: { id: client },
                },
            },
        });

        res.status(201).json({
            message: "Projeto criado com sucesso",
            project: project
        });
    } catch (error) {
        console.error("Erro ao criar projeto:", error);
        res.status(500).json({
            message: "Erro ao criar projeto",
            error: error.message
        });
    }
};


const listEnterpriseProjects = async (req, res) => {
    try {
        const projects = await prisma.project.findMany({
            where: { enterpriseId: req.user.enterpriseId },
            include: {
                client: true,      
                owner: true,      
            },
        });
        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({
            message: "Erro ao listar projetos",
            error: error.message
        });
    }
};


const listMyProjects = async (req, res) => {
    const ownerId = req.user.id;

    try {
        const projects = await prisma.project.findMany({
            where: { ownerId: ownerId },
            include: {
                client: true,      
                owner: true,      
            },
        });
        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({
            message: "Erro ao listar meus projetos",
            error: error.message
        });
    }
};

const detailsProject = async (req, res) => {
    const projectId = parseInt(req.params.id);


    try {
        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                client: true,
                owner: true,
            },
        });

        if (!project) {
            return res.status(404).json({ message: "Projeto não encontrado" });
            console.log("Project not found for ID:", projectId);
        }

        res.status(200).json(project);
    } catch (error) {
        console.log("Error fetching project details:", error);
        res.status(500).json({
            
            message: "Erro ao obter detalhes do projeto",
            error: error.message
        });
    }
};

export { detailsProject };
export default createProject;
export { listEnterpriseProjects };
export { listMyProjects };
