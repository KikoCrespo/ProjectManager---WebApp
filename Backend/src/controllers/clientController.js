import pkg from "../generated/prisma/index.js"; // importa o client Prisma gerado
const { PrismaClient } = pkg; // importa a classe PrismaClient
const prisma = new PrismaClient();


const createClient = async (req, res) => {
    const { name, description, address, phoneNumber, email } = req.body;
    const enterpriseId = req.user.enterpriseId;

    try {
        if (!name || !email) {
            return res.status(400).json({ message: "Prencha os campos obrigatórios" });
        }

        const AssociaDate = new Date();
        const client = await prisma.clients.create({
            data: { name, description, address, phoneNumber, email, AssociaDate, enterpriseId },
        });
        
        res.status(201).json({
            message: "Cliente criado com sucesso",
            client: client
        });
    } catch (error) {
        res.status(500).json({
            message: "Erro ao criar cliente",
            error: error.message
        });
    }
};




const listClients = async (req, res) => {
    try {
        const clients = await prisma.clients.findMany({
            where: { enterpriseId: req.user.enterpriseId }
    });     
        res.status(200).json(clients);
    } catch (error) {
        res.status(500).json({
            message: "Erro ao listar clientes",
            error: error.message
        });
    }
};
export default createClient;
export { listClients };
